import assert from 'node:assert/strict';
import http from 'node:http';
import { appendFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';
import { chromium } from '@playwright/test';
import { discoverSystems, repoRoot } from './release-lib.mjs';

const DEFINE_BTN_RE = /customElements\.define\(\s*['"`]([a-z][a-z0-9-]*)-btn['"`]/;
const WARMUP_RUNS = 2;
const MEASURED_RUNS = 5;
const HARD_MOUNT_CEILING_MS = 1500;
const SOFT_RATIO_BUDGET = 12;

function discoverPrefix(system) {
  const btnPath = path.join(repoRoot, 'packages', `${system}-components`, 'src', 'ds-btn', 'ds-btn.ts');
  const match = DEFINE_BTN_RE.exec(readFileSync(btnPath, 'utf8'));
  assert.ok(match, `Could not determine element prefix for ${system} from ${btnPath}`);
  return match[1];
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
}

async function getListenerCounts(cdp, expression, types) {
  const evalRes = await cdp.send('Runtime.evaluate', { expression, objectGroup: 'perf-listeners' });
  const { listeners } = await cdp.send('DOMDebugger.getEventListeners', {
    objectId: evalRes.result.objectId,
  });
  await cdp.send('Runtime.releaseObjectGroup', { objectGroup: 'perf-listeners' });
  const counts = {};
  for (const type of types) {
    counts[type] = listeners.filter((l) => l.type === type).length;
  }
  return counts;
}

async function countLiveInstances(cdp, tagName) {
  await cdp.send('Runtime.discardConsoleEntries');
  await cdp.send('HeapProfiler.collectGarbage');
  await cdp.send('HeapProfiler.collectGarbage');

  const protoRes = await cdp.send('Runtime.evaluate', {
    expression: `customElements.get('${tagName}').prototype`,
    objectGroup: 'perf-gc',
  });
  const queryRes = await cdp.send('Runtime.queryObjects', {
    prototypeObjectId: protoRes.result.objectId,
    objectGroup: 'perf-gc',
  });
  const props = await cdp.send('Runtime.getProperties', {
    objectId: queryRes.objects.objectId,
    ownProperties: true,
  });
  const lenProp = props.result.find((p) => p.name === 'length');
  const count = lenProp?.value?.value ?? 0;
  await cdp.send('Runtime.releaseObjectGroup', { objectGroup: 'perf-gc' });
  return count;
}

async function getMetricMap(cdp) {
  const { metrics } = await cdp.send('Performance.getMetrics');
  return Object.fromEntries(metrics.map((m) => [m.name, m.value]));
}

const systems = discoverSystems();
const bundles = new Map();
const tokenCssMap = new Map();

for (const system of systems) {
  const pkgDir = path.join(repoRoot, 'packages', `${system}-components`);
  const res = await esbuild.build({
    entryPoints: [path.join(pkgDir, 'dist', 'index.js')],
    bundle: true,
    minify: true,
    format: 'esm',
    platform: 'browser',
    conditions: ['production'],
    nodePaths: [path.join(pkgDir, 'node_modules')],
    write: false,
  });
  bundles.set(system, res.outputFiles[0].text);
  tokenCssMap.set(system, readFileSync(path.join(repoRoot, 'packages', `${system}-tokens`, 'dist', 'web', 'tokens.css'), 'utf8'));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  const jsMatch = /^\/bundle\/([a-z0-9-]+)\.js$/.exec(url.pathname);
  if (jsMatch && bundles.has(jsMatch[1])) {
    res.writeHead(200, { 'content-type': 'application/javascript; charset=utf-8' });
    res.end(bundles.get(jsMatch[1]));
    return;
  }
  const cssMatch = /^\/tokens\/([a-z0-9-]+)\.css$/.exec(url.pathname);
  if (cssMatch && tokenCssMap.has(cssMatch[1])) {
    res.writeHead(200, { 'content-type': 'text/css; charset=utf-8' });
    res.end(tokenCssMap.get(cssMatch[1]));
    return;
  }
  const pageMatch = /^\/perf\/([a-z0-9-]+)$/.exec(url.pathname);
  if (pageMatch && bundles.has(pageMatch[1])) {
    const sys = pageMatch[1];
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <link rel="stylesheet" href="/tokens/${sys}.css" />
    <style>
      body { margin: 0; font-family: system-ui, sans-serif; }
      #stage { padding: 16px; }
      .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
      .btn-grid { display: flex; flex-wrap: wrap; gap: 8px; }
      .scroller { height: 400px; overflow: auto; }
    </style>
    <script type="module" src="/bundle/${sys}.js"></script>
  </head>
  <body><div id="stage"></div></body>
</html>`);
    return;
  }
  res.writeHead(404);
  res.end('Not found');
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();

const browser = await chromium.launch({
  headless: true,
  args: [
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
  ],
});

const summaryRows = [];
const warnings = [];

try {
  for (const system of systems) {
    const pfx = discoverPrefix(system);
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    const page = await context.newPage();

    // Block external network/font requests for deterministic local measurement.
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(`http://127.0.0.1:${port}/`)) return route.continue();
      return route.abort();
    });

    const cdp = await context.newCDPSession(page);
    await cdp.send('Performance.enable');
    await cdp.send('HeapProfiler.enable');

    await page.goto(`http://127.0.0.1:${port}/perf/${system}`, { waitUntil: 'networkidle' });

    // Full warm-up pass so Lit template caches are populated before measurements.
    await page.evaluate(async (p) => {
      const stage = document.getElementById('stage');
      stage.innerHTML = `
        <${p}-btn><button>Warm</button></${p}-btn>
        <${p}-card>Warm</${p}-card>
        <${p}-input><input aria-label="w" /></${p}-input>
        <${p}-checkbox><input type="checkbox" aria-label="c" /></${p}-checkbox>
        <${p}-radio><input type="radio" name="w" aria-label="r" /></${p}-radio>
        <${p}-toggle><input type="checkbox" aria-label="t" /></${p}-toggle>
        <button id="warm-tip-anchor">A</button>
        <${p}-tooltip for="warm-tip-anchor">Tip</${p}-tooltip>
      `;
      await Promise.all([...stage.querySelectorAll('*')].map((el) => el.updateComplete).filter(Boolean));
      stage.innerHTML = '';
    }, pfx);

    // ------------------------------------------------------------------
    // 1. Deterministic global & local listener checks (DOMDebugger)
    // ------------------------------------------------------------------
    const baseWin = await getListenerCounts(cdp, 'window', ['scroll', 'resize']);
    const baseDoc = await getListenerCounts(cdp, 'document', ['keydown']);

    await page.evaluate(async (p) => {
      const stage = document.getElementById('stage');
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 500; i += 1) {
        const b = document.createElement('button');
        b.id = `t-anc-${i}`;
        b.textContent = 'A';
        const tip = document.createElement(`${p}-tooltip`);
        tip.setAttribute('for', b.id);
        tip.textContent = 'Hint';
        frag.append(b, tip);
      }
      stage.appendChild(frag);
      await new Promise((r) => requestAnimationFrame(r));
    }, pfx);

    const hiddenWin = await getListenerCounts(cdp, 'window', ['scroll', 'resize']);
    const hiddenDoc = await getListenerCounts(cdp, 'document', ['keydown']);
    assert.equal(hiddenWin.scroll - baseWin.scroll, 0, `${system}: 500 hidden tooltips added window scroll listeners`);
    assert.equal(hiddenWin.resize - baseWin.resize, 0, `${system}: 500 hidden tooltips added window resize listeners`);
    assert.equal(hiddenDoc.keydown - baseDoc.keydown, 0, `${system}: 500 hidden tooltips added document keydown listeners`);

    await page.evaluate(async () => {
      document.getElementById('t-anc-0').dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
      await new Promise((r) => requestAnimationFrame(r));
    });
    const shownWin = await getListenerCounts(cdp, 'window', ['scroll', 'resize']);
    const shownDoc = await getListenerCounts(cdp, 'document', ['keydown']);
    assert.equal(shownWin.scroll - baseWin.scroll, 1, `${system}: shown tooltip should attach 1 scroll listener`);
    assert.equal(shownWin.resize - baseWin.resize, 1, `${system}: shown tooltip should attach 1 resize listener`);
    assert.equal(shownDoc.keydown - baseDoc.keydown, 1, `${system}: shown tooltip should attach 1 keydown listener`);

    await page.evaluate(async () => {
      document.getElementById('t-anc-0').dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
      await new Promise((r) => requestAnimationFrame(r));
    });
    const afterHideWin = await getListenerCounts(cdp, 'window', ['scroll', 'resize']);
    const afterHideDoc = await getListenerCounts(cdp, 'document', ['keydown']);
    assert.equal(afterHideWin.scroll - baseWin.scroll, 0, `${system}: hidden tooltip leaked scroll listener`);
    assert.equal(afterHideWin.resize - baseWin.resize, 0, `${system}: hidden tooltip leaked resize listener`);
    assert.equal(afterHideDoc.keydown - baseDoc.keydown, 0, `${system}: hidden tooltip leaked keydown listener`);

    await page.evaluate(() => {
      document.getElementById('stage').innerHTML = '';
    });

    // ------------------------------------------------------------------
    // 2. Deterministic memory & detached-input listener leak checks
    //    (tooltip + checkbox + radio + toggle)
    // ------------------------------------------------------------------
    await page.evaluate(async (p) => {
      const stage = document.getElementById('stage');
      window.__leakCheckAnchor = document.createElement('button');
      window.__leakCheckAnchor.id = 'leak-anchor';
      stage.appendChild(window.__leakCheckAnchor);

      window.__leakCheckCheckbox = document.createElement('input');
      window.__leakCheckCheckbox.type = 'checkbox';
      window.__leakCheckRadio = document.createElement('input');
      window.__leakCheckRadio.type = 'radio';
      window.__leakCheckRadio.name = 'leak-rad';
      window.__leakCheckToggle = document.createElement('input');
      window.__leakCheckToggle.type = 'checkbox';

      for (let i = 0; i < 100; i += 1) {
        const tip = document.createElement(`${p}-tooltip`);
        tip.setAttribute('for', 'leak-anchor');
        tip.textContent = 't';

        const cb = document.createElement(`${p}-checkbox`);
        const cbInp = i === 99 ? window.__leakCheckCheckbox : Object.assign(document.createElement('input'), { type: 'checkbox' });
        cb.appendChild(cbInp);

        const rad = document.createElement(`${p}-radio`);
        const radInp = i === 99 ? window.__leakCheckRadio : Object.assign(document.createElement('input'), { type: 'radio', name: `g-${i}` });
        rad.appendChild(radInp);

        const tog = document.createElement(`${p}-toggle`);
        const togInp = i === 99 ? window.__leakCheckToggle : Object.assign(document.createElement('input'), { type: 'checkbox' });
        tog.appendChild(togInp);

        const sl = document.createElement(`${p}-slider`);
        const slInp = Object.assign(document.createElement('input'), { type: 'range', min: '0', max: '100', value: '50' });
        sl.appendChild(slInp);

        stage.append(tip, cb, rad, tog, sl);
        if (i === 99) {
          // Detach native inputs before hosts disconnect to verify stored #input cleanup.
          cbInp.remove();
          radInp.remove();
          togInp.remove();
        }
        tip.remove();
        cb.remove();
        rad.remove();
        tog.remove();
        sl.remove();
      }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, pfx);

    const anchorListeners = await getListenerCounts(cdp, 'window.__leakCheckAnchor', ['mouseenter', 'mouseleave', 'focusin', 'focusout']);
    assert.deepEqual(anchorListeners, { mouseenter: 0, mouseleave: 0, focusin: 0, focusout: 0 }, `${system}: tooltip leaked anchor listeners`);

    for (const [label, expr] of [
      ['checkbox', 'window.__leakCheckCheckbox'],
      ['radio', 'window.__leakCheckRadio'],
      ['toggle', 'window.__leakCheckToggle'],
    ]) {
      const counts = await getListenerCounts(cdp, expr, ['change']);
      assert.equal(counts.change, 0, `${system}: ${label} leaked change listener on detached input`);
    }

    await page.evaluate(() => {
      delete window.__leakCheckAnchor;
      delete window.__leakCheckCheckbox;
      delete window.__leakCheckRadio;
      delete window.__leakCheckToggle;
      document.getElementById('stage').innerHTML = '';
    });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

    for (const suffix of ['tooltip', 'checkbox', 'radio', 'toggle', 'slider']) {
      const live = await countLiveInstances(cdp, `${pfx}-${suffix}`);
      assert.equal(live, 0, `${system}: ${live} leaked ${pfx}-${suffix} instances remained after GC`);
    }

    // ------------------------------------------------------------------
    // 2b. Batch 2B deterministic checks: popover, dialog, table, tabs
    // ------------------------------------------------------------------
    const base2bWin = await getListenerCounts(cdp, 'window', ['scroll', 'resize']);
    const base2bDoc = await getListenerCounts(cdp, 'document', ['keydown']);
    const baseSheets = await page.evaluate(() => document.adoptedStyleSheets.length);

    // Popover: 500 closed instances add 0 global listeners; fallback positioning adds 1 scroll + 1 resize while open and 0 on hide/disconnect.
    await page.evaluate(async (p) => {
      const stage = document.getElementById('stage');
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 500; i += 1) {
        const pop = document.createElement(`${p}-popover`);
        pop.textContent = 'p';
        frag.appendChild(pop);
      }
      stage.appendChild(frag);
      await new Promise((r) => requestAnimationFrame(r));
    }, pfx);

    const closedPopWin = await getListenerCounts(cdp, 'window', ['scroll', 'resize']);
    const closedPopDoc = await getListenerCounts(cdp, 'document', ['keydown']);
    assert.equal(closedPopWin.scroll - base2bWin.scroll, 0, `${system}: 500 closed popovers added scroll listeners`);
    assert.equal(closedPopWin.resize - base2bWin.resize, 0, `${system}: 500 closed popovers added resize listeners`);
    assert.equal(closedPopDoc.keydown - base2bDoc.keydown, 0, `${system}: 500 closed popovers added keydown listeners`);

    // Stub CSS.supports to false to exercise fallback positioning listener lifecycle
    await page.evaluate(async (p) => {
      const stage = document.getElementById('stage');
      stage.innerHTML = '';
      window.__origCssSupports = CSS.supports.bind(CSS);
      CSS.supports = () => false;
      const btn = document.createElement('button');
      btn.id = 'pop-fb-anc';
      const pop = document.createElement(`${p}-popover`);
      pop.id = 'pop-fb';
      pop.setAttribute('for', 'pop-fb-anc');
      pop.textContent = 'Fallback';
      stage.append(btn, pop);
      pop.showPopover();
      await new Promise((r) => requestAnimationFrame(r));
    }, pfx);

    const openPopWin = await getListenerCounts(cdp, 'window', ['scroll', 'resize']);
    assert.equal(openPopWin.scroll - base2bWin.scroll, 1, `${system}: open fallback popover should attach 1 scroll listener`);
    assert.equal(openPopWin.resize - base2bWin.resize, 1, `${system}: open fallback popover should attach 1 resize listener`);

    await page.evaluate(async () => {
      document.getElementById('pop-fb').hidePopover();
      await new Promise((r) => requestAnimationFrame(r));
    });
    const afterPopHideWin = await getListenerCounts(cdp, 'window', ['scroll', 'resize']);
    assert.equal(afterPopHideWin.scroll - base2bWin.scroll, 0, `${system}: hidden fallback popover leaked scroll listener`);
    assert.equal(afterPopHideWin.resize - base2bWin.resize, 0, `${system}: hidden fallback popover leaked resize listener`);

    // Remove while open -> 0 leaked listeners
    await page.evaluate(async () => {
      const pop = document.getElementById('pop-fb');
      pop.showPopover();
      await new Promise((r) => requestAnimationFrame(r));
      pop.remove();
      CSS.supports = window.__origCssSupports;
      delete window.__origCssSupports;
      document.getElementById('stage').innerHTML = '';
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    });
    const afterPopRemoveWin = await getListenerCounts(cdp, 'window', ['scroll', 'resize']);
    assert.equal(afterPopRemoveWin.scroll - base2bWin.scroll, 0, `${system}: disconnected open popover leaked scroll listener`);
    assert.equal(afterPopRemoveWin.resize - base2bWin.resize, 0, `${system}: disconnected open popover leaked resize listener`);

    // Dialog: 100 showModal/close cycles + disconnect while open leaves 0 global listeners and closed inner dialog
    const disconnectedDialogOpen = await page.evaluate(async (p) => {
      const stage = document.getElementById('stage');
      for (let i = 0; i < 100; i += 1) {
        const dlg = document.createElement(`${p}-dialog`);
        dlg.setAttribute('label', 'Test');
        dlg.textContent = 'Body';
        stage.appendChild(dlg);
        dlg.showModal();
        dlg.close();
        dlg.remove();
      }
      const openDlg = document.createElement(`${p}-dialog`);
      openDlg.setAttribute('label', 'Open');
      stage.appendChild(openDlg);
      openDlg.showModal();
      const inner = openDlg.shadowRoot.querySelector('dialog');
      openDlg.remove();
      const stillOpen = inner.open;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return stillOpen;
    }, pfx);
    assert.equal(disconnectedDialogOpen, false, `${system}: disconnecting an open dialog did not close its inner <dialog>`);

    // Table: 500 instances grow document.adoptedStyleSheets by exactly 1 and self-heal after clear
    const tableSheetResult = await page.evaluate(async (p) => {
      const stage = document.getElementById('stage');
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 500; i += 1) {
        const tbl = document.createElement(`${p}-table`);
        tbl.innerHTML = '<table><tbody><tr><td>1</td></tr></tbody></table>';
        frag.appendChild(tbl);
      }
      stage.appendChild(frag);
      const after500 = document.adoptedStyleSheets.length;
      stage.innerHTML = '';

      document.adoptedStyleSheets = [];
      const healTbl = document.createElement(`${p}-table`);
      stage.appendChild(healTbl);
      const afterHeal = document.adoptedStyleSheets.length;
      healTbl.remove();
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return { after500, afterHeal };
    }, pfx);
    assert.equal(tableSheetResult.after500 - baseSheets, 1, `${system}: 500 tables should adopt exactly 1 shared stylesheet`);
    assert.equal(tableSheetResult.afterHeal, 1, `${system}: table did not re-adopt stylesheet after adoptedStyleSheets reset`);

    // Tabs: mount/unmount 50 instances -> 0 global listeners
    await page.evaluate(async (p) => {
      const stage = document.getElementById('stage');
      for (let i = 0; i < 50; i += 1) {
        const tabs = document.createElement(`${p}-tabs`);
        tabs.setAttribute('label', 'Sections');
        tabs.innerHTML = '<button slot="tab" role="tab" aria-selected="true">A</button><div role="tabpanel">A</div>';
        stage.appendChild(tabs);
        tabs.remove();
      }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, pfx);

    for (const suffix of ['popover', 'dialog', 'table', 'tabs']) {
      const live = await countLiveInstances(cdp, `${pfx}-${suffix}`);
      assert.equal(live, 0, `${system}: ${live} leaked ${pfx}-${suffix} instances remained after GC`);
    }

    // ------------------------------------------------------------------
    // 2c. Batch 2C deterministic checks: kbd, skeleton, toast, pagination
    // ------------------------------------------------------------------
    const base2cWin = await getListenerCounts(cdp, 'window', ['scroll', 'resize']);
    const base2cDoc = await getListenerCounts(cdp, 'document', ['keydown']);

    await page.evaluate(async (p) => {
      const stage = document.getElementById('stage');
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 50; i += 1) {
        const kbd = document.createElement(`${p}-kbd`);
        kbd.textContent = 'K';
        const skel = document.createElement(`${p}-skeleton`);
        skel.setAttribute('animated', '');
        const toast = document.createElement(`${p}-toast`);
        toast.setAttribute('dismissible', '');
        toast.innerHTML = '<span slot="header">Saved</span>Done<button slot="dismiss">×</button>';
        const pg = document.createElement(`${p}-pagination`);
        pg.innerHTML = '<a href="#1" aria-current="page">1</a><a href="#2">2</a>';
        frag.append(kbd, skel, toast, pg);
      }
      stage.appendChild(frag);
      await new Promise((r) => requestAnimationFrame(r));
    }, pfx);

    const open2cWin = await getListenerCounts(cdp, 'window', ['scroll', 'resize']);
    const open2cDoc = await getListenerCounts(cdp, 'document', ['keydown']);
    assert.equal(open2cWin.scroll - base2cWin.scroll, 0, `${system}: Batch 2C components added scroll listeners`);
    assert.equal(open2cWin.resize - base2cWin.resize, 0, `${system}: Batch 2C components added resize listeners`);
    assert.equal(open2cDoc.keydown - base2cDoc.keydown, 0, `${system}: Batch 2C components added keydown listeners`);

    await page.evaluate(async () => {
      document.getElementById('stage').innerHTML = '';
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    });

    for (const suffix of ['kbd', 'skeleton', 'toast', 'pagination']) {
      const live = await countLiveInstances(cdp, `${pfx}-${suffix}`);
      assert.equal(live, 0, `${system}: ${live} leaked ${pfx}-${suffix} instances remained after GC`);
    }

    // ------------------------------------------------------------------
    // 3. Deterministic layout & style-recalc checks (batch, scroll, hover)
    // ------------------------------------------------------------------
    const beforeBatch = await getMetricMap(cdp);
    await page.evaluate(async (p) => {
      const stage = document.getElementById('stage');
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 500; i += 1) {
        const el = document.createElement(`${p}-btn`);
        el.innerHTML = '<button>Action</button>';
        frag.appendChild(el);
      }
      stage.appendChild(frag);
      await new Promise((r) => requestAnimationFrame(r));
    }, pfx);
    const afterBatch = await getMetricMap(cdp);
    const batchLayouts = Math.round(afterBatch.LayoutCount - beforeBatch.LayoutCount);
    assert.ok(batchLayouts <= 2, `${system}: 500-button batch triggered ${batchLayouts} layouts (expected <= 2)`);

    // Hover interaction cost in a 100-button `:has()` grid (RecalcStyleDuration + LayoutDuration)
    await page.evaluate(async (p) => {
      const stage = document.getElementById('stage');
      stage.innerHTML = '<div class="btn-grid"></div>';
      const grid = stage.querySelector('.btn-grid');
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 100; i += 1) {
        const el = document.createElement(`${p}-btn`);
        el.innerHTML = `<button id="hb-${i}">Btn ${i}</button>`;
        frag.appendChild(el);
      }
      grid.appendChild(frag);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, pfx);

    const beforeHover = await getMetricMap(cdp);
    for (let i = 0; i < 10; i += 1) {
      await page.hover(`#hb-${i}`);
    }
    const afterHover = await getMetricMap(cdp);
    const hoverRecalcMs = (afterHover.RecalcStyleDuration - beforeHover.RecalcStyleDuration) * 1000;
    const hoverLayoutMs = (afterHover.LayoutDuration - beforeHover.LayoutDuration) * 1000;
    assert.ok(hoverRecalcMs < 500, `${system}: 100-btn hover RecalcStyleDuration ${hoverRecalcMs.toFixed(1)}ms exceeded 500ms ceiling`);

    // Scroll + hover 60-card grid (vibrancy in Glassline) with 60 hidden tooltips
    await page.evaluate(async (p) => {
      const stage = document.getElementById('stage');
      stage.innerHTML = '<div class="scroller"><div class="grid"></div></div>';
      const grid = stage.querySelector('.grid');
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 60; i += 1) {
        const card = document.createElement(`${p}-card`);
        card.setAttribute('interactive', '');
        card.id = `sc-card-${i}`;
        card.innerHTML = `<span slot="header">Card ${i}</span><button id="sc-anc-${i}">Info</button><${p}-tooltip for="sc-anc-${i}">Detail</${p}-tooltip>`;
        frag.appendChild(card);
      }
      grid.appendChild(frag);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }, pfx);

    const beforeScroll = await getMetricMap(cdp);
    await page.evaluate(async () => {
      const scroller = document.querySelector('.scroller');
      for (let y = 50; y <= 300; y += 50) {
        scroller.scrollTop = y;
        scroller.dispatchEvent(new Event('scroll'));
      }
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    });
    const afterScroll = await getMetricMap(cdp);
    const scrollLayouts = Math.round(afterScroll.LayoutCount - beforeScroll.LayoutCount);
    assert.equal(scrollLayouts, 0, `${system}: scrolling 60-card grid triggered ${scrollLayouts} layouts (expected 0)`);

    // ------------------------------------------------------------------
    // 4. Relative wall-time & CDP script/style/layout mount benchmarks
    //    (500 instances of btn, card, input, tooltip vs 500 native buttons)
    // ------------------------------------------------------------------
    const measureMount = async (kind) => {
      const wallSamples = [];
      const cpuSamples = [];
      for (let run = 0; run < WARMUP_RUNS + MEASURED_RUNS; run += 1) {
        const before = await getMetricMap(cdp);
        const wallMs = await page.evaluate(
          async ({ p, k }) => {
            const stage = document.getElementById('stage');
            stage.innerHTML = '';
            const t0 = performance.now();
            const frag = document.createDocumentFragment();
            for (let i = 0; i < 500; i += 1) {
              if (k === 'native') {
                const wrap = document.createElement('div');
                wrap.innerHTML = '<button>Action</button>';
                frag.appendChild(wrap);
              } else if (k === 'btn') {
                const el = document.createElement(`${p}-btn`);
                el.innerHTML = '<button>Action</button>';
                frag.appendChild(el);
              } else if (k === 'card') {
                const el = document.createElement(`${p}-card`);
                el.textContent = 'Card';
                frag.appendChild(el);
              } else if (k === 'input') {
                const el = document.createElement(`${p}-input`);
                el.innerHTML = '<input aria-label="i" />';
                frag.appendChild(el);
              } else if (k === 'tooltip') {
                const el = document.createElement(`${p}-tooltip`);
                el.textContent = 'Hint';
                frag.appendChild(el);
              }
            }
            stage.appendChild(frag);
            void stage.offsetHeight;
            await new Promise((r) => requestAnimationFrame(r));
            const dt = performance.now() - t0;
            stage.innerHTML = '';
            return dt;
          },
          { p: pfx, k: kind },
        );
        const after = await getMetricMap(cdp);
        const cpuMs =
          ((after.ScriptDuration - before.ScriptDuration) +
            (after.RecalcStyleDuration - before.RecalcStyleDuration) +
            (after.LayoutDuration - before.LayoutDuration)) *
          1000;
        if (run >= WARMUP_RUNS) {
          wallSamples.push(wallMs);
          cpuSamples.push(cpuMs);
        }
      }
      return { wallMs: median(wallSamples), cpuMs: median(cpuSamples) };
    };

    const nativeMount = await measureMount('native');
    const mountResults = {};
    for (const kind of ['btn', 'card', 'input', 'tooltip']) {
      const m = await measureMount(kind);
      const ratio = m.wallMs / Math.max(nativeMount.wallMs, 1);
      assert.ok(
        m.wallMs < HARD_MOUNT_CEILING_MS,
        `${system}: 500-${kind} mount median ${m.wallMs.toFixed(1)}ms exceeded hard ceiling ${HARD_MOUNT_CEILING_MS}ms`,
      );
      if (ratio > SOFT_RATIO_BUDGET) {
        warnings.push(
          `${system}: 500-${kind} mount ratio ${ratio.toFixed(1)}x (${m.wallMs.toFixed(1)}ms vs ${nativeMount.wallMs.toFixed(1)}ms native) exceeded soft budget ${SOFT_RATIO_BUDGET}x`,
        );
      }
      mountResults[kind] = { ...m, ratio };
    }

    summaryRows.push(
      `| \`${system}\` | 0 leaked | 0 leaked | ${batchLayouts} / ${scrollLayouts} | ${hoverRecalcMs.toFixed(1)} ms / ${hoverLayoutMs.toFixed(1)} ms | btn ${mountResults.btn.wallMs.toFixed(0)}ms (${mountResults.btn.ratio.toFixed(1)}×), card ${mountResults.card.wallMs.toFixed(0)}ms, input ${mountResults.input.wallMs.toFixed(0)}ms, tip ${mountResults.tooltip.wallMs.toFixed(0)}ms |`,
    );

    await context.close();
  }

  const report = [
    '### Runtime Performance & Leak Report (Playwright + CDP)',
    '',
    '| System | Listeners | Live After GC | Layouts (500-Batch / 60-Scroll) | 100-Btn Hover (Style / Layout) | 500-Instance Mount Medians |',
    '|---|---|---|---|---|---|',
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

  console.log(`Runtime perf & leak checks passed for ${systems.join(', ')}.`);
} finally {
  await browser.close();
  server.close();
}
