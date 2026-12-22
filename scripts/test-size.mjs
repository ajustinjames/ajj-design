import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import * as esbuild from 'esbuild';
import { rolldown } from 'rolldown';
import { discoverSystems, repoRoot, SCOPE } from './release-lib.mjs';

const updateMode = process.argv.includes('--update');
const budgetsPath = path.join(repoRoot, 'size-budgets.json');
const LIT_EXTERNALS = ['lit', 'lit/*', 'lit-html', 'lit-html/*', 'lit-element', 'lit-element/*', '@lit/*'];
const DEFINE_RE = /customElements\.define\(\s*['"`]((?:[a-z][a-z0-9-]*)-[a-z0-9-]+)['"`]/g;

function gzipSize(buf) {
  return zlib.gzipSync(buf, { level: 9 }).length;
}

function brotliSize(buf) {
  return zlib.brotliCompressSync(buf, {
    params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 },
  }).length;
}

function roundUp64(bytes) {
  return Math.ceil(bytes / 64) * 64;
}

function walkFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out.sort();
}

function extractDefines(code) {
  return new Set([...code.matchAll(DEFINE_RE)].map((m) => m[1]));
}

function packAndExtract(packageDir, extractTarget) {
  const packDir = mkdtempSync(path.join(os.tmpdir(), 'ajj-size-pack-'));
  try {
    execFileSync('pnpm', ['--dir', packageDir, 'pack', '--pack-destination', packDir], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    const tarballs = readdirSync(packDir).filter((f) => f.endsWith('.tgz'));
    assert.equal(tarballs.length, 1, `Expected 1 tarball for ${packageDir}`);
    const tarballPath = path.join(packDir, tarballs[0]);
    const tarballBytes = statSync(tarballPath).size;

    mkdirSync(extractTarget, { recursive: true });
    execFileSync('tar', ['-xzf', tarballPath, '-C', extractTarget, '--strip-components=1']);

    const unpackedBytes = walkFiles(extractTarget).reduce((sum, f) => sum + statSync(f).size, 0);
    return { tarballBytes, unpackedBytes };
  } finally {
    rmSync(packDir, { recursive: true, force: true });
  }
}

function discoverExpectedComponents(system) {
  const srcDir = path.join(repoRoot, 'packages', `${system}-components`, 'src');
  const components = [];
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || !entry.name.startsWith('ds-')) continue;
    const file = path.join(srcDir, entry.name, `${entry.name}.ts`);
    const source = readFileSync(file, 'utf8');
    if (source.includes('lit/decorators')) {
      throw new Error(`${path.relative(repoRoot, file)} imports lit/decorators — use native static properties instead`);
    }
    const tags = [...extractDefines(source)];
    assert.equal(tags.length, 1, `Expected 1 customElements.define in ${path.relative(repoRoot, file)}, found ${tags.length}`);
    components.push({
      dir: entry.name,
      subpath: `./${entry.name.slice('ds-'.length)}`,
      tag: tags[0],
    });
  }
  return components.sort((a, b) => a.subpath.localeCompare(b.subpath));
}

async function bundleWithEsbuild(entryCode, resolveDir) {
  const result = await esbuild.build({
    stdin: {
      contents: entryCode,
      resolveDir,
      sourcefile: 'entry.js',
    },
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    conditions: ['production'],
    metafile: true,
    write: false,
    external: LIT_EXTERNALS,
  });
  const output = result.outputFiles[0];
  const metaOutput = Object.values(result.metafile.outputs)[0];
  return {
    code: output.text,
    bytes: Buffer.from(output.contents),
    inputs: metaOutput.inputs,
  };
}

async function bundleWithRolldown(entryFile, cwd) {
  const build = await rolldown({
    input: entryFile,
    cwd,
    external: (id) =>
      id === 'lit' ||
      id.startsWith('lit/') ||
      id === 'lit-html' ||
      id.startsWith('lit-html/') ||
      id === 'lit-element' ||
      id.startsWith('lit-element/') ||
      id.startsWith('@lit/'),
    resolve: {
      conditionNames: ['production', 'import', 'default'],
    },
  });
  try {
    const { output } = await build.generate({ format: 'es' });
    const chunk = output.find((item) => item.type === 'chunk');
    assert.ok(chunk, 'Expected Rolldown to emit an ESM chunk');
    return {
      code: chunk.code,
      modules: chunk.modules,
    };
  } finally {
    await build.close();
  }
}

const systems = discoverSystems();
const existingBudgets = existsSync(budgetsPath) ? JSON.parse(readFileSync(budgetsPath, 'utf8')) : {};
const nextBudgets = {};
const failures = [];
const warnings = [];
const summaryRows = [];

const workRoot = mkdtempSync(path.join(os.tmpdir(), 'ajj-size-work-'));

try {
  // Measure shared lit peer size once for context (not budgeted).
  const litContext = await esbuild.build({
    stdin: { contents: `export * from 'lit';`, resolveDir: path.join(repoRoot, 'packages', `${systems[0]}-components`), sourcefile: 'lit-ctx.js' },
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    conditions: ['production'],
    write: false,
  });
  const litGz = gzipSize(Buffer.from(litContext.outputFiles[0].contents));

  for (const system of systems) {
    const tokensDir = path.join(repoRoot, 'packages', `${system}-tokens`);
    const componentsDir = path.join(repoRoot, 'packages', `${system}-components`);
    const expected = discoverExpectedComponents(system);
    const expectedTags = new Set(expected.map((c) => c.tag));

    // Check zero __decorate helpers in built dist/
    const distFiles = walkFiles(path.join(componentsDir, 'dist')).filter((f) => f.endsWith('.js'));
    for (const f of distFiles) {
      if (readFileSync(f, 'utf8').includes('__decorate')) {
        failures.push(`${path.relative(repoRoot, f)} contains TypeScript __decorate helper`);
      }
    }

    const sysWork = path.join(workRoot, system);
    const tokensExtract = path.join(sysWork, 'node_modules', SCOPE, `${system}-tokens`);
    const componentsExtract = path.join(sysWork, 'node_modules', SCOPE, `${system}-components`);

    const tokensPack = packAndExtract(tokensDir, tokensExtract);
    const componentsPack = packAndExtract(componentsDir, componentsExtract);

    const manifest = JSON.parse(readFileSync(path.join(componentsExtract, 'package.json'), 'utf8'));

    // Check exports map consistency against src/ds-*/
    const componentExportKeys = Object.keys(manifest.exports ?? {})
      .filter((k) => k !== '.' && k !== './package.json' && !k.endsWith('.css') && !k.startsWith('./foundations/'))
      .sort();
    assert.deepEqual(
      componentExportKeys,
      expected.map((c) => c.subpath),
      `${system}: package.json exports out of sync with src/ds-*/`,
    );

    // 1. Barrel bundle check with esbuild
    const pkgImport = `${SCOPE}/${system}-components`;
    const barrelEsbuild = await bundleWithEsbuild(`import '${pkgImport}';`, sysWork);
    const esbuildRenderedDs = new Set(
      Object.entries(barrelEsbuild.inputs)
        .filter(([, info]) => info.bytesInOutput > 0)
        .map(([id]) => id.replaceAll('\\', '/'))
        .map((id) => /dist\/(ds-[^/]+)\/\1\.js$/.exec(id)?.[1])
        .filter(Boolean),
    );
    for (const comp of expected) {
      if (!esbuildRenderedDs.has(comp.dir)) {
        failures.push(`${system} barrel (esbuild): ${comp.dir} was pruned to 0 bytes`);
      }
    }
    assert.deepEqual(
      extractDefines(barrelEsbuild.code),
      expectedTags,
      `${system} barrel (esbuild): missing customElements.define registrations`,
    );

    // 2. Barrel bundle check with Rolldown (Vite 8 bundler — #12/#14 guard)
    const barrelEntryFile = path.join(sysWork, 'barrel-entry.js');
    writeFileSync(barrelEntryFile, `import '${pkgImport}';\n`, 'utf8');
    const barrelRolldown = await bundleWithRolldown(barrelEntryFile, sysWork);
    const rolldownRenderedDs = new Set(
      Object.entries(barrelRolldown.modules)
        .filter(([, mod]) => mod.renderedLength > 0)
        .map(([id]) => id.replaceAll('\\', '/'))
        .map((id) => /dist\/(ds-[^/]+)\/\1\.js$/.exec(id)?.[1])
        .filter(Boolean),
    );
    for (const comp of expected) {
      if (!rolldownRenderedDs.has(comp.dir)) {
        failures.push(`${system} barrel (rolldown): ${comp.dir} was pruned to 0 bytes`);
      }
    }
    assert.deepEqual(
      extractDefines(barrelRolldown.code),
      expectedTags,
      `${system} barrel (rolldown): missing customElements.define registrations`,
    );

    // 3. Negative control: prove Rolldown drops registrations if sideEffects is flipped to false (#12/#14)
    const negWork = path.join(workRoot, `${system}-neg-control`);
    const negPkgDir = path.join(negWork, 'node_modules', SCOPE, `${system}-components`);
    cpSync(componentsExtract, negPkgDir, { recursive: true });
    const negManifestPath = path.join(negPkgDir, 'package.json');
    const negManifest = JSON.parse(readFileSync(negManifestPath, 'utf8'));
    negManifest.sideEffects = false;
    writeFileSync(negManifestPath, JSON.stringify(negManifest, null, 2), 'utf8');
    const negEntryFile = path.join(negWork, 'barrel-entry.js');
    writeFileSync(negEntryFile, `import '${pkgImport}';\n`, 'utf8');
    const negRolldown = await bundleWithRolldown(negEntryFile, negWork);
    assert.equal(
      extractDefines(negRolldown.code).size,
      0,
      `${system} negative control failed: expected Rolldown to drop registrations when sideEffects=false`,
    );

    // 4. Per-component subpath isolation checks (esbuild + rolldown sample)
    const subpathMetrics = {};
    for (const comp of expected) {
      const subImport = `${pkgImport}/${comp.subpath.slice(2)}`;
      const subEsbuild = await bundleWithEsbuild(`import '${subImport}';`, sysWork);

      const renderedDsDirs = Object.entries(subEsbuild.inputs)
        .filter(([, info]) => info.bytesInOutput > 0)
        .map(([id]) => id.replaceAll('\\', '/'))
        .map((id) => /dist\/(ds-[^/]+)\/\1\.js$/.exec(id)?.[1])
        .filter(Boolean);

      assert.deepEqual(
        renderedDsDirs,
        [comp.dir],
        `${system} subpath ${comp.subpath}: leaked sibling modules [${renderedDsDirs.join(', ')}]`,
      );
      assert.deepEqual(
        [...extractDefines(subEsbuild.code)],
        [comp.tag],
        `${system} subpath ${comp.subpath}: unexpected customElements.define set`,
      );
      if (subEsbuild.code.includes('console.warn')) {
        failures.push(`${system} subpath ${comp.subpath}: production bundle still contains console.warn`);
      }

      subpathMetrics[comp.subpath] = {
        raw: subEsbuild.bytes.length,
        gzip: gzipSize(subEsbuild.bytes),
      };
    }

    // Spot-check Rolldown subpath isolation on ./btn as well
    const btnEntryFile = path.join(sysWork, 'btn-entry.js');
    writeFileSync(btnEntryFile, `import '${pkgImport}/btn';\n`, 'utf8');
    const btnRolldown = await bundleWithRolldown(btnEntryFile, sysWork);
    assert.deepEqual(
      [...extractDefines(btnRolldown.code)],
      [expected.find((c) => c.subpath === './btn').tag],
      `${system} subpath ./btn (rolldown): leaked sibling registrations`,
    );

    // 5. Token CSS sizes
    const tokenCss = {};
    for (const file of ['tokens.css', 'tokens-dark.css', 'tokens-theme.css']) {
      const buf = readFileSync(path.join(tokensExtract, 'dist', 'web', file));
      tokenCss[file] = { raw: buf.length, gzip: gzipSize(buf) };
    }

    const barrelRaw = barrelEsbuild.bytes.length;
    const barrelGzip = gzipSize(barrelEsbuild.bytes);
    const barrelBrotli = brotliSize(barrelEsbuild.bytes);

    nextBudgets[system] = {
      componentsTarball: roundUp64(Math.ceil(componentsPack.tarballBytes * 1.1)),
      tokensTarball: roundUp64(Math.ceil(tokensPack.tarballBytes * 1.1)),
      barrelGzip: roundUp64(Math.ceil(barrelGzip * 1.05)),
      barrelBrotli: roundUp64(Math.ceil(barrelBrotli * 1.05)),
      tokensCssGzip: Object.fromEntries(
        Object.entries(tokenCss).map(([file, m]) => [
          file,
          roundUp64(Math.max(Math.ceil(m.gzip * 1.1), m.gzip + 128)),
        ]),
      ),
      componentsGzip: Object.fromEntries(
        Object.entries(subpathMetrics).map(([sub, m]) => [
          sub,
          roundUp64(Math.max(Math.ceil(m.gzip * 1.1), m.gzip + 256)),
        ]),
      ),
    };

    const checkBudget = (label, actual, limit) => {
      if (limit === undefined) {
        failures.push(`${label}: missing budget entry in size-budgets.json (actual ${actual} B)`);
        return;
      }
      if (actual > limit) {
        failures.push(`${label}: ${actual} B exceeds budget ${limit} B (+${actual - limit} B)`);
      } else if (actual < limit * 0.75 && limit - actual >= 512) {
        warnings.push(`${label}: ${actual} B is <75% of budget ${limit} B — consider tightening`);
      }
    };

    if (!updateMode) {
      const b = existingBudgets[system];
      if (!b) {
        failures.push(`${system}: missing system entry in size-budgets.json`);
      } else {
        checkBudget(`${system} components tarball`, componentsPack.tarballBytes, b.componentsTarball);
        checkBudget(`${system} tokens tarball`, tokensPack.tarballBytes, b.tokensTarball);
        checkBudget(`${system} barrel gzip`, barrelGzip, b.barrelGzip);
        checkBudget(`${system} barrel brotli`, barrelBrotli, b.barrelBrotli);
        for (const [file, m] of Object.entries(tokenCss)) {
          checkBudget(`${system} ${file} gzip`, m.gzip, b.tokensCssGzip?.[file]);
        }
        for (const [sub, m] of Object.entries(subpathMetrics)) {
          checkBudget(`${system} ${sub} gzip`, m.gzip, b.componentsGzip?.[sub]);
        }
      }
    }

    const maxComp = Object.entries(subpathMetrics).reduce((best, cur) => (cur[1].gzip > best[1].gzip ? cur : best));
    summaryRows.push(
      `| \`${system}\` | ${componentsPack.tarballBytes} B (${componentsPack.unpackedBytes} B unpacked) | ${barrelRaw} B | ${barrelGzip} B | ${barrelBrotli} B | \`${maxComp[0]}\` (${maxComp[1].gzip} B gz) | ${tokenCss['tokens.css'].gzip} B gz |`,
    );
  }

  if (updateMode) {
    writeFileSync(budgetsPath, `${JSON.stringify(nextBudgets, null, 2)}\n`, 'utf8');
    console.log(`Updated ${path.relative(repoRoot, budgetsPath)}`);
  }

  const report = [
    '### Package Size & Tree-Shaking Report',
    '',
    `Shared peer \`lit\` (context only, excluded from component budgets): **${litGz} B gz**`,
    '',
    '| System | Components Tarball | Barrel Raw | Barrel Gzip | Barrel Brotli | Largest Subpath | `tokens.css` |',
    '|---|---|---|---|---|---|---|',
    ...summaryRows,
    '',
  ].join('\n');

  console.log(report);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${report}\n`, 'utf8');
  }

  for (const w of warnings) {
    console.warn(`WARN: ${w}`);
  }

  if (failures.length > 0) {
    for (const f of failures) {
      console.error(`FAIL: ${f}`);
    }
    process.exit(1);
  }

  console.log(`Size, tree-shaking (esbuild + rolldown), and #12/#14 negative-control checks passed for ${systems.join(', ')}.`);
} finally {
  rmSync(workRoot, { recursive: true, force: true });
}
