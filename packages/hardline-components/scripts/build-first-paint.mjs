// Writes dist/first-paint.css from the built components. Runs after build-components.mjs.
// Reads the development build because minifying rewrites selectors (::before to :before).
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';
import * as components from '../dist/development/index.js';
import { firstPaintCss, firstPaintEntries } from './first-paint-css.mjs';

const { code } = await esbuild.transform(firstPaintCss(firstPaintEntries(components)), {
  loader: 'css',
  minify: true,
  target: ['chrome111', 'safari16.4', 'firefox121'],
});
writeFileSync(path.join(import.meta.dirname, '../dist/first-paint.css'), code);
