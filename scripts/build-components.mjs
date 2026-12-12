import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';

const pkgDir = process.cwd();
const srcDir = path.join(pkgDir, 'src');
const distDir = path.join(pkgDir, 'dist');
const devDistDir = path.join(distDir, 'development');
const tsconfigPath = path.join(pkgDir, 'tsconfig.build.json');
const repoRoot = path.resolve(import.meta.dirname, '..');
const tscBin = path.join(repoRoot, 'node_modules', '.bin', 'tsc');

const CSS_TARGET = ['chrome111', 'safari16.4', 'firefox121'];
const CSS_LITERAL_RE = /\bcss`([^`]*)`/g;

function walkTsFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkTsFiles(full));
    } else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.d.ts')) {
      results.push(full);
    }
  }
  return results.sort();
}

/**
 * Decode standard JS template-literal escapes from raw source text (which has
 * already been verified to contain no `${` interpolations) so esbuild minifies
 * the exact CSS string Lit receives at runtime, without double-escaping `\`.
 */
function cookTemplateLiteral(raw) {
  return raw.replace(/\\(\r\n|[\s\S])/g, (_, seq) => {
    switch (seq) {
      case '\\':
        return '\\';
      case '`':
        return '`';
      case '$':
        return '$';
      case 'n':
        return '\n';
      case 'r':
        return '\r';
      case 't':
        return '\t';
      case '\n':
      case '\r\n':
        return '';
      default:
        return `\\${seq}`;
    }
  });
}

function escapeTemplateLiteral(text) {
  return text.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

function minifyCssLiteralsPlugin() {
  return {
    name: 'minify-lit-css-literals',
    setup(build) {
      build.onLoad({ filter: /\.ts$/ }, async (args) => {
        const source = readFileSync(args.path, 'utf8');
        if (!source.includes('css`')) {
          return { contents: source, loader: 'ts' };
        }

        const matches = [...source.matchAll(CSS_LITERAL_RE)];
        if (matches.length === 0) {
          return { contents: source, loader: 'ts' };
        }

        let out = '';
        let lastIndex = 0;
        for (const match of matches) {
          const [fullMatch, rawCss] = match;
          const start = match.index;
          if (rawCss.includes('${')) {
            throw new Error(
              `${path.relative(repoRoot, args.path)}: interpolated css\`...\` literals are disallowed; compose shared CSSResult partials via static styles = [shared, css\`...\`] instead.`,
            );
          }

          const cookedCss = cookTemplateLiteral(rawCss);
          const transformed = await esbuild.transform(cookedCss, {
            loader: 'css',
            minify: true,
            target: CSS_TARGET,
          });
          const minCss = escapeTemplateLiteral(transformed.code.trim());

          out += source.slice(lastIndex, start) + 'css`' + minCss + '`';
          lastIndex = start + fullMatch.length;
        }
        out += source.slice(lastIndex);

        return { contents: out, loader: 'ts' };
      });
    },
  };
}

// 1. Clean dist so deleted components never linger in published tarballs.
rmSync(distDir, { recursive: true, force: true });

// 2. Emit .d.ts declarations via tsc (tsconfig.build.json sets emitDeclarationOnly: true).
execFileSync(tscBin, ['-p', tsconfigPath], {
  cwd: pkgDir,
  stdio: 'inherit',
});

const entryPoints = walkTsFiles(srcDir);

// 3. Emit readable development ESM with __DEV__ checks intact.
await esbuild.build({
  entryPoints,
  outbase: srcDir,
  outdir: devDistDir,
  format: 'esm',
  target: 'es2022',
  bundle: false,
  minify: false,
  tsconfig: tsconfigPath,
});

// 4. Emit minified production ESM with CSS literals minified and __DEV__ stripped.
await esbuild.build({
  entryPoints,
  outbase: srcDir,
  outdir: distDir,
  format: 'esm',
  target: 'es2022',
  bundle: false,
  minify: true,
  define: {
    'globalThis.__DEV__': 'false',
  },
  tsconfig: tsconfigPath,
  plugins: [minifyCssLiteralsPlugin()],
});
