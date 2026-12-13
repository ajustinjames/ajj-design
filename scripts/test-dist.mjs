import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import http from 'node:http';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import * as esbuild from 'esbuild';
import { chromium } from '@playwright/test';
import { discoverSystems, repoRoot, SCOPE } from './release-lib.mjs';

const DEFINE_RE = /customElements\.define\(\s*['"`]((?:[a-z][a-z0-9-]*)-[a-z0-9-]+)['"`]/g;

function discoverExpectedTags(system) {
  const srcDir = path.join(repoRoot, 'packages', `${system}-components`, 'src');
  const tags = [];
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || !entry.name.startsWith('ds-')) continue;
    const source = readFileSync(path.join(srcDir, entry.name, `${entry.name}.ts`), 'utf8');
    const found = [...source.matchAll(DEFINE_RE)].map((m) => m[1]);
    assert.equal(found.length, 1);
    tags.push(found[0]);
  }
  return tags.sort();
}

function packAndExtract(packageDir, extractTarget) {
  const packDir = mkdtempSync(path.join(os.tmpdir(), 'ajj-dist-pack-'));
  try {
    execFileSync('pnpm', ['--dir', packageDir, 'pack', '--pack-destination', packDir], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    });
    const tarballs = readdirSync(packDir).filter((f) => f.endsWith('.tgz'));
    mkdirSync(extractTarget, { recursive: true });
    execFileSync('tar', ['-xzf', path.join(packDir, tarballs[0]), '-C', extractTarget, '--strip-components=1']);
  } finally {
    rmSync(packDir, { recursive: true, force: true });
  }
}

function verifyTokenReferences(system, tags) {
  const prefix = tags[0].split('-')[0];
  const tokensCss = readFileSync(path.join(repoRoot, 'packages', `${system}-tokens`, 'dist', 'web', 'tokens.css'), 'utf8');
  const defined = new Set([...tokensCss.matchAll(/(--[a-z]+-[a-z0-9-]+)\s*:/g)].map((m) => m[1]));
  const srcDir = path.join(repoRoot, 'packages', `${system}-components`, 'src');
  const missing = [];
  const tokenRe = new RegExp(`var\\((--${prefix}-(?:alias|global)-[a-z0-9-]+)`, 'g');
  for (const entry of readdirSync(srcDir, { recursive: true })) {
    const file = String(entry);
    if (!file.endsWith('.ts')) continue;
    const src = readFileSync(path.join(srcDir, file), 'utf8');
    for (const m of src.matchAll(tokenRe)) {
      if (!defined.has(m[1])) {
        missing.push(`${file}: ${m[1]}`);
      }
    }
  }
  assert.deepEqual(missing, [], `${system}: undefined alias/global tokens referenced in src: ${missing.join(', ')}`);
}

const systems = discoverSystems();
const workRoot = mkdtempSync(path.join(os.tmpdir(), 'ajj-dist-test-'));
const prodBundles = new Map();
const devBundles = new Map();

try {
  for (const system of systems) {
    const expectedTags = discoverExpectedTags(system);
    verifyTokenReferences(system, expectedTags);
    const sysWork = path.join(workRoot, system);
    const extractDir = path.join(sysWork, 'node_modules', SCOPE, `${system}-components`);
    packAndExtract(path.join(repoRoot, 'packages', `${system}-components`), extractDir);

    const common = {
      stdin: {
        contents: `import '${SCOPE}/${system}-components';`,
        resolveDir: sysWork,
        sourcefile: 'dist-smoke.js',
      },
      bundle: true,
      format: 'esm',
      platform: 'browser',
      nodePaths: [path.join(repoRoot, 'packages', `${system}-components`, 'node_modules')],
      write: false,
    };

    const prodRes = await esbuild.build({ ...common, minify: true, conditions: ['production'] });
    const devRes = await esbuild.build({ ...common, minify: false, conditions: ['development'] });
    prodBundles.set(system, prodRes.outputFiles[0].text);
    devBundles.set(system, devRes.outputFiles[0].text);
  }

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://127.0.0.1');
    const jsMatch = /^\/bundle\/(prod|dev)\/([a-z0-9-]+)\.js$/.exec(url.pathname);
    if (jsMatch) {
      const map = jsMatch[1] === 'prod' ? prodBundles : devBundles;
      if (map.has(jsMatch[2])) {
        res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' });
        res.end(map.get(jsMatch[2]));
        return;
      }
    }
    const pageMatch = /^\/page\/(prod|dev)\/([a-z0-9-]+)$/.exec(url.pathname);
    if (pageMatch && prodBundles.has(pageMatch[2])) {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(
        `<!doctype html><html><head><meta charset="utf-8"><script type="module" src="/bundle/${pageMatch[1]}/${pageMatch[2]}.js"></script></head><body><div id="mount"></div></body></html>`,
      );
      return;
    }
    res.writeHead(404);
    res.end('Not found');
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const browser = await chromium.launch({ headless: true });

  const extractCssRules = async (page, tags) => {
    const raw = await page.evaluate((tagList) => {
      const dump = {};
      for (const tag of tagList) {
        const ctor = customElements.get(tag);
        const styles = [...(ctor?.elementStyles ?? [])];
        if (ctor?.lightStyles) styles.push(ctor.lightStyles);
        const rules = [];
        for (const s of styles) {
          const sheet = s.styleSheet;
          if (!sheet) continue;
          for (const rule of sheet.cssRules) {
            rules.push(rule.cssText);
          }
        }
        dump[tag] = rules.join('\n');
      }
      return dump;
    }, tags);

    // Canonicalize both parsed browser CSSOM sheets through esbuild's CSS minifier
    // so harmless token-format differences (150ms vs .15s, quotes, 0.5 vs .5) match
    // while semantic mismatches (like double-escaped `content:` backslashes) fail loudly.
    const canonical = {};
    for (const [tag, cssText] of Object.entries(raw)) {
      const res = await esbuild.transform(cssText, {
        loader: 'css',
        minify: true,
        target: ['chrome111', 'safari16.4', 'firefox121'],
      });
      canonical[tag] = res.code.trim();
    }
    return canonical;
  };

  try {
    for (const system of systems) {
      const expectedTags = discoverExpectedTags(system);
      const prefix = expectedTags[0].split('-')[0];
      const page = await browser.newPage();
      const pageErrors = [];
      const consoleIssues = [];
      page.on('pageerror', (err) => pageErrors.push(err.message));
      page.on('console', (msg) => {
        if (msg.type() === 'error' || msg.type() === 'warning') {
          consoleIssues.push(`${msg.type()}: ${msg.text()}`);
        }
      });

      await page.goto(`http://127.0.0.1:${port}/page/prod/${system}`, { waitUntil: 'networkidle' });

      const result = await page.evaluate(
        async ({ tags, pfx }) => {
          const missing = tags.filter((tag) => !customElements.get(tag));
          const mount = document.getElementById('mount');
          const noShadow = [];
          for (const tag of tags) {
            const el = document.createElement(tag);
            mount.appendChild(el);
            if (typeof el.updateComplete?.then === 'function') {
              await el.updateComplete;
            }
            if (!el.shadowRoot) {
              noShadow.push(tag);
            }
          }

          // Verify reactive property reflection works in production dist (guards against class-field shadowing).
          const btn = document.createElement(`${pfx}-btn`);
          btn.innerHTML = '<button>Click</button>';
          mount.appendChild(btn);
          await btn.updateComplete;
          const initialVariant = btn.getAttribute('variant');
          btn.variant = 'primary';
          await btn.updateComplete;
          const updatedVariant = btn.getAttribute('variant');

          return { missing, noShadow, initialVariant, updatedVariant };
        },
        { tags: expectedTags, pfx: prefix },
      );

      assert.deepEqual(result.missing, [], `${system}: unregistered elements in production dist`);
      assert.deepEqual(result.noShadow, [], `${system}: elements missing shadowRoot in production dist`);
      assert.equal(result.initialVariant, 'default', `${system}: initial variant failed to reflect`);
      assert.equal(result.updatedVariant, 'primary', `${system}: reactive variant update failed to reflect`);
      assert.deepEqual(pageErrors, [], `${system}: uncaught page errors in production dist`);
      assert.deepEqual(consoleIssues, [], `${system}: console warnings/errors in production dist (dev warnings must be stripped)`);

      // Verify parsed CSSOM rules match 1:1 between production and development builds (catches backslash/minifier bugs).
      const prodCss = await extractCssRules(page, expectedTags);
      await page.close();

      const devPage = await browser.newPage();
      await devPage.goto(`http://127.0.0.1:${port}/page/dev/${system}`, { waitUntil: 'networkidle' });
      const devCss = await extractCssRules(devPage, expectedTags);
      await devPage.close();

      for (const tag of expectedTags) {
        assert.deepEqual(prodCss[tag], devCss[tag], `${system}: prod vs dev CSSOM mismatch on <${tag}>`);
      }

      console.log(`dist smoke passed for ${system} (${expectedTags.length} elements registered, shadow DOM + reactivity + prod/dev CSS parity verified, 0 warnings).`);
    }
  } finally {
    await browser.close();
    server.close();
  }
} finally {
  rmSync(workRoot, { recursive: true, force: true });
}
