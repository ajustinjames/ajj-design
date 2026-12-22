import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const repoRoot = path.resolve(import.meta.dirname, '..');
const packagesDir = path.join(repoRoot, 'packages');
const checkOnly = process.argv.includes('--check');

function discoverComponentPackages() {
  return readdirSync(packagesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.endsWith('-components'))
    .map((entry) => path.join(packagesDir, entry.name))
    .filter((dir) => existsSync(path.join(dir, 'package.json')))
    .sort();
}

function buildExportsMap(pkgDir) {
  const srcDir = path.join(pkgDir, 'src');
  const exportsMap = {
    '.': {
      types: './dist/index.d.ts',
      development: './dist/development/index.js',
      default: './dist/index.js',
    },
  };

  const componentDirs = readdirSync(srcDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('ds-'))
    .map((entry) => entry.name)
    .sort();

  for (const dir of componentDirs) {
    const entryFile = path.join(srcDir, dir, `${dir}.ts`);
    if (!existsSync(entryFile)) {
      throw new Error(`Expected component entrypoint at ${path.relative(repoRoot, entryFile)}`);
    }
    const subpath = `./${dir.slice('ds-'.length)}`;
    exportsMap[subpath] = {
      types: `./dist/${dir}/${dir}.d.ts`,
      development: `./dist/development/${dir}/${dir}.js`,
      default: `./dist/${dir}/${dir}.js`,
    };
  }

  const ariaPath = path.join(srcDir, 'foundations', 'aria-association-controller.ts');
  if (existsSync(ariaPath)) {
    exportsMap['./foundations/aria-association-controller'] = {
      types: './dist/foundations/aria-association-controller.d.ts',
      development: './dist/development/foundations/aria-association-controller.js',
      default: './dist/foundations/aria-association-controller.js',
    };
  }

  if (hasFirstPaintCss(pkgDir)) {
    exportsMap['./first-paint.css'] = './dist/first-paint.css';
  }

  exportsMap['./package.json'] = './package.json';
  return exportsMap;
}

/** Systems with a first-paint stylesheet generate it as a second build step. */
function hasFirstPaintCss(pkgDir) {
  return existsSync(path.join(pkgDir, 'scripts', 'build-first-paint.mjs'));
}

let drifted = false;

for (const pkgDir of discoverComponentPackages()) {
  const manifestPath = path.join(pkgDir, 'package.json');
  const raw = readFileSync(manifestPath, 'utf8');
  const manifest = JSON.parse(raw);

  const nextManifest = {
    ...manifest,
    exports: buildExportsMap(pkgDir),
    sideEffects: true,
    scripts: {
      ...manifest.scripts,
      build: `node ../../scripts/build-components.mjs${hasFirstPaintCss(pkgDir) ? ' && node scripts/build-first-paint.mjs' : ''}`,
    },
  };

  const formatted = `${JSON.stringify(nextManifest, null, 2)}\n`;
  if (raw !== formatted) {
    if (checkOnly) {
      console.error(
        `${path.relative(repoRoot, manifestPath)} is out of sync with src/ds-*/ components. Run \`pnpm sync:exports\`.`,
      );
      drifted = true;
    } else {
      writeFileSync(manifestPath, formatted, 'utf8');
      console.log(`Updated ${path.relative(repoRoot, manifestPath)}`);
    }
  }
}

if (drifted) {
  process.exit(1);
}

if (checkOnly) {
  console.log('All component package exports are in sync.');
}
