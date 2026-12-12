# Phase 1: Lightweight Runtime, Build Pipeline & Performance/Storage Gates

- **Date:** 2026-12-12
- **Status:** Approved
- **Tracking Issue:** `#64` (https://github.com/ajustinjames/ajj-design/issues/64)
- **Related:** [Architecture Decisions & Learnings](./2026-12-12-architecture-decisions-and-learnings.md)

## Context & Why

Before expanding each design system from 21 components to ~35–40 components (Phases 2 and 3), we want every component and package to be lightweight to ship and fast to run — without losing any features, visual fidelity, or backwards compatibility.

An audit of the current packages surfaced concrete inefficiencies:
1. **All-or-nothing imports:** Consumers can only import `"."` (`./dist/index.js`), pulling in all 21 components (and soon ~35–40) even if a page uses two elements.
2. **Decorator bloat:** Every compiled component file in `dist/` inlines a ~450 B TypeScript `__decorate` helper and imports `lit/decorators.js`.
3. **Unminified template CSS/HTML:** `tsc` emits raw formatted CSS and HTML inside `css\`...\`` and `html\`...\`` template literals (~65–80 KB raw `dist/**/*.js` per component package, of which ~60% is CSS template text).
4. **Duplicated shadow stylesheets & dev warning strings:** Common CSS blocks (reduced-motion resets, visually-hidden slotted inputs) are repeated across components, 7 Hardline and 7 Glassline components have transitions without `prefers-reduced-motion`, and `globalThis.__DEV__ !== false` checks cannot be statically stripped by most production bundlers.
5. **Idle global listeners & choice-control listener leaks:** `ds-tooltip` registers `document` `keydown` and `window` `scroll`/`resize` listeners on `connectedCallback` even while hidden, causing unnecessary work on every scroll event. In addition, `ds-checkbox`, `ds-radio`, and `ds-toggle` re-query the slotted `<input>` in `disconnectedCallback`, leaking listeners if the input was swapped or removed.
6. **No automated guardrails:** CI runs unit tests and release dry-runs, but does not measure package size, tree-shaking safety, mount latency, memory leaks, or style/layout cost.

## Decisions & Rationale

### 1. Per-Component Subpath Exports (Safe Tree-Shaking)
- Keep `"."` pointing to the full barrel (`./dist/index.js`) so existing consumers need zero changes.
- Add explicit subpath exports per component in every `packages/*-components/package.json`, e.g.:
  - `"./btn"` → `./dist/ds-btn/ds-btn.js` (+ `.d.ts`)
  - `"./card"` → `./dist/ds-card/ds-card.js` (+ `.d.ts`)
  - `"./foundations/aria-association-controller"` (optional convenience alongside `.`)
- **Learnings from `#12` & `#14`:** Keep `"sideEffects": true` — do not switch to fragile `sideEffects` globs (which easily miss `dist/development/**` or `dist/foundations/*` and caused `#14`). Every `ds-*` module calls `customElements.define`, and no component imports a sibling, so subpath isolation comes directly from the module graph (`./btn` never pulls in `./card`).
- **Automated sync:** Maintain `exports` via `scripts/sync-exports.mjs` (`--check` in CI) and extend `scripts/verify-publish-metadata.mjs` to assert every `exports` target exists in the tarball, `types` is first, and `sideEffects === true`.

### 2. Native Lit `static properties` + Guarded `customElements.define`
- Replace `@customElement(...)`, `@property(...)`, and `@state()` TypeScript experimental decorators with Lit's native `static properties: PropertyDeclarations = { ... }`, `declare` fields (initialized in `constructor()` so production bundles can never silently shadow reactive accessors regardless of `useDefineForClassFields`), and inline guarded registration:
  ```ts
  if (!customElements.get('hl-btn')) {
    customElements.define('hl-btn', DsBtn);
  }
  ```
- **Why over `importHelpers: true` + `tslib`:** Eliminates the helper *and* the `lit/decorators.js` import completely, removes a runtime dependency (`tslib`), keeps startup evaluation faster, and matches Lit's recommended minimal-bundle pattern.
- **Guard rationale:** Guarding `customElements.define` prevents `NotSupportedError` crashes in micro-frontend or duplicate-bundle setups.

### 3. Shared Minified Build Step + `development` / `default` Conditional Exports
- Keep `tsc -p tsconfig.build.json` for type-checking and `.d.ts` declaration emission.
- Add a shared root build script (`scripts/build-components.mjs`, using `esbuild` + a CSS template-literal minifier) that produces:
  - **Production (`default`)** output in `dist/` with minified JS, minified `css\`...\`` literals (`html\`...\`` literals are ~3.5% of source and intentionally left untouched to avoid parser dependencies), and dev-only warning blocks statically eliminated (`__DEV__ = false`).
  - **Development (`development`)** conditional export (matching Lit's own `package.json` convention) where dev warnings (`disabled` sync, missing `id`, unassociated `label-for`) stay active for local development and tests.
- Minify emitted `tokens.css`, `tokens-dark.css`, and `tokens-theme.css` in `packages/*-tokens/sd.config.js` while keeping custom property names and selectors identical.

### 4. Shared `CSSResult` Partials & Runtime Hygiene
- **Shared CSS partials (`src/foundations/shared-styles.ts`, internal only — never exported from `index.ts` or `exports`):**
  - `reducedMotionTransitions` (disables `transition` on host, shadow descendants, and direct `::slotted(*)` children under `prefers-reduced-motion: reduce`, intentionally never touching `animation` so spinners keep their motion behavior; also fixes 7 Hardline and 7 Glassline components missing reduced-motion handling).
  - `choiceControl` (shared host/slotted-input layout for `checkbox`, `radio`, and `toggle` while preserving per-component `--*-disabled-opacity` tokens and explicit hit-target dimensions).
- **Fix `ds-tooltip` across all 3 systems:**
  - Use an `AbortController` to attach `document` `keydown` and `window` `scroll`/`resize` listeners inside `#show()` and abort them in `#hide()` (also called from `#detachAnchor()` and `disconnectedCallback()`).
  - Keep initial `#reposition()` synchronous on `#show()` (with `if (this._visible)` guard on `updateComplete.then`) and coalesce `scroll`/`resize` updates with `requestAnimationFrame`.
- **Fix `ds-checkbox`, `ds-radio`, and `ds-toggle` listener leaks across all 3 systems:**
  - Store the attached native `<input>` reference in a private field (`#input`) and detach from that exact reference in `disconnectedCallback()`.
- **Compositor containment:** Apply `contain: layout style` **only** to `gl-card` and `gl-alert` (already containing blocks and stacking contexts via `backdrop-filter`). Do **not** apply to `hl-card`/`hl-alert` (creates a new `position: fixed` containing block breaking tooltips), `il-card`/`il-alert` (scopes document CSS counters and alters float wrapping), or inline-level components (drops baseline alignment).

### 5. Automated Storage & Performance CI Gates
- **Storage & Tree-Shaking (`pnpm test:size`, `scripts/test-size.mjs`):**
  - Reads per-system budgets from `size-budgets.json`.
  - Measures and checks:
    1. Packed npm tarball size (`pnpm pack`) for every `*-tokens` and `*-components` package.
    2. Full barrel raw, gzip, and brotli bytes (JS and CSS).
    3. Per-component single-import gzipped size (excluding peer `lit`).
  - Runs real **`esbuild` AND `rolldown`** bundle checks against packed & extracted tarballs per system:
    1. **Barrel safety (`#12`/`#14` guard):** Bundling `import '@ajustinjames/<sys>-components'` retains every `ds-*` module (rendered bytes > 0) and every `customElements.define` call; plus a negative control asserting flipping `sideEffects: false` fails the barrel check.
    2. **Subpath isolation:** Bundling `import '@ajustinjames/<sys>-components/<name>'` retains only `ds-<name>` + `foundations/*`, defines only `<prefix>-<name>`, and contains zero `console.warn` calls in production (`default`) output.
- **Runtime Performance & Leak Suite (`pnpm test:perf`, `scripts/test-perf.mjs` via Playwright + CDP):**
  - **Bulk Mount Benchmark:** Mount 500 instances of representative components (`btn`, `card`, `input`, `tooltip`) per system and assert script + style + layout time stays under budget.
  - **Memory & Listener Leak Audit:** Mount 100 interactive components (`tooltip`, `checkbox`, `radio`, `toggle`), disconnect them, trigger GC via CDP, and assert detached DOM nodes and active global listeners return to baseline.
  - **Style/Layout Frame Cost:** Measure `RecalcStyleDuration` and `LayoutDuration` while scrolling/hovering a Glassline `backdrop-filter` card grid and a Hardline `:has()` button grid.
- Wire both `pnpm test:size` and `pnpm test:perf` into `.github/workflows/ci.yml`.

## Learnings & Constraints

- **Strict semver:** Adding subpath exports is a `minor` change; changing internal build/decorator mechanics is non-breaking. Existing `.` barrel imports, `Ds*` class exports, and all CSS custom properties remain untouched.
- **Release script compatibility:** Keep `"version": "0.0.0"` untouched; ensure `pnpm verify:publish-metadata` and `pnpm release:dry-run` pass with the new `exports` map and build outputs.
- **Inkline constraints:** Any shared CSS or containment changes in `inkline-components` must continue passing `packages/inkline-components/test/foundations/design-constraints.test.ts`.
- **Storybook & Web Test Runner:** Local dev/test runs (`pnpm test`, `pnpm storybook`, `pnpm build-storybook`) must continue working seamlessly without requiring manual flags.

## Verification & Acceptance Criteria

- [ ] All 3 systems expose per-component subpath exports alongside `"."` and pass `pnpm verify:publish-metadata` and `pnpm release:dry-run`.
- [ ] Zero `__decorate` helpers appear in `packages/*-components/dist/**/*.js`.
- [ ] Measurable reduction in `default`-condition production JS/CSS bundle bytes (raw, gzip, brotli) documented in the PR summary, with tarball and per-component budgets tracked in `size-budgets.json`.
- [ ] `ds-tooltip` registers zero `window`/`document` listeners while hidden and cleans up on hide/disconnect across all 3 systems.
- [ ] `pnpm test:size` enforces tarball, gzip, per-component, barrel-registration (`#12`/`#14`), and subpath tree-shaking assertions.
- [ ] `pnpm test:perf` passes mount, GC/leak, and style/layout budgets in headless Chromium.
- [ ] Existing `pnpm test`, `pnpm test:issues`, `pnpm test:release`, and `pnpm build-storybook` all pass, with zero visual screenshot regressions.
- [ ] `.github/workflows/ci.yml` runs `pnpm test:size` and `pnpm test:perf` on every PR and push to `main`.
