# Architecture Decisions & Learnings

- **Date:** 2026-12-12
- **Status:** Approved
- **Scope:** Platform-wide (`hardline`, `glassline`, `inkline`, and future design systems)

## Context & Why

`ajj-design` has matured from a single design system (`hardline`) into a three-system platform (`hardline`, `glassline`, `inkline`) with 21 shared components per system. Before roughly doubling the component catalog, we are encoding the architectural decisions and hard-won production learnings that govern how packages are structured, built, bundled, and extended.

Every decision below exists to prevent regressions, keep runtime and storage overhead minimal, and preserve each design system's distinct identity.

---

## Decision 1 — Visual-Shell Architecture & Native HTML Delegation

**Decision:** Components remain **Tier A visual shells** built with Lit. Application state, form submission, routing, and data loading stay in the consuming app, and interactive behavior delegates to native HTML elements whenever the platform provides one.

**Why:**
- Wrapping native `<button>`, `<input>`, `<textarea>`, `<select>`, `<details>`, `<dialog>`, `<table>`, `<input type="range">`, and the Popover API keeps component code tiny and gives consumers built-in keyboard navigation, form participation, focus management, and assistive-technology semantics for free.
- Avoiding internal state machines keeps components framework-agnostic across React, Angular, Vue, Svelte, and plain HTML without wrapper mismatches.
- Cross-shadow ARIA wiring stays centralized in `AriaAssociationController` rather than re-implemented ad hoc per component.

**Trade-off:** Consumers slot native elements inside shells (e.g., `<hl-btn><button>Save</button></hl-btn>`). This is slightly more verbose than monolithic components, so shells must never silently swallow native attributes or drift out of sync (e.g., `disabled` dev warnings).

---

## Decision 2 — Bundler Tree-Shaking & `sideEffects` Safety (Learnings from `#12` & `#14`)

**Learning:** In early `hardline-components` releases (`#12`, `#14`), two production-only Vite/Rollup failures caused `customElements.get('hl-btn')` to return `undefined` in deployed apps while dev servers appeared to work:
1. **`#12`:** Barrel-only `export * from './ds-btn/ds-btn.js'` statements were dropped by Vite/Rollup when consumers used a bare side-effect import (`import '@ajustinjames/hardline-components'`), because no exported binding was referenced.
2. **`#14`:** Declaring `"sideEffects": ["**/*.css", "./dist/index.js"]` preserved `index.js`, but Rollup still pruned its internal `import './ds-btn/ds-btn.js'` statements because `./dist/ds-*/*.js` was not covered by the `sideEffects` glob.

**Decision:**
- The root barrel (`src/index.ts`) must **always** explicitly `import './ds-*/ds-*.js'` for registration side effects before `export * from ...`.
- Every module that executes `customElements.define(...)` must be explicitly covered by `sideEffects` (either `"sideEffects": true` or explicit patterns matching both `./dist/index.js` and every component registration module).
- Granular bundle savings are achieved through **per-component subpath exports** (e.g., `@ajustinjames/hardline-components/btn`) — when a consumer imports a subpath, bundlers only traverse that component's module graph and never touch sibling components, even while component modules stay safely marked side-effectful.
- CI must verify **both** invariants with a real bundler:
  1. Barrel import retains every component's registration (prevents `#12`/`#14` regression).
  2. Subpath import retains the target component's registration and excludes all unrelated sibling components.

---

## Decision 3 — Two-Tier Component Model: Shared Core + System-Signature Components

**Decision:** Move from strict 1:1 component parity across all systems to a **two-tier model**:
1. **Shared Core** — General UI primitives (`btn`, `input`, `textarea`, `dialog`, `table`, `tabs`, etc.) shipped in **every** system with an identical attribute, slot, part, and event API, styled strictly to each system's aesthetic constraints.
2. **System-Signature Components** — Domain-native components shipped only where they belong aesthetically and semantically (`hl-readout`/`hl-meter` for industrial Hardline, `gl-dock`/`gl-hud` for spatial Glassline, `il-blockquote`/`il-byline`/`il-sidenote` for editorial Inkline).

**Why:**
- Strict parity across fundamentally different aesthetics (industrial instrument panel vs. liquid glass OS chrome vs. broadsheet newspaper) forces every system down to lowest-common-denominator widgets and leaves each system's strongest use cases unexpressed (already anticipated in `#48` for Inkline editorial components).
- Keeping the Shared Core API identical still lets apps swap themes/systems for standard UI flows without rewriting markup.

**Consequence for scaffolding:** `scripts/create-system.sh` currently clones `packages/hardline-*` verbatim. Once Hardline gains system-signature components, the scaffold must separate Shared Core components from Hardline-exclusive components so new systems start with a clean shared core.

---

## Decision 4 — Lightweight Runtime & Storage First (Before Expansion)

**Decision:** Optimize the build pipeline, runtime patterns, and automated size/performance gates (**Phase 1**) *before* expanding the catalog (**Phases 2 & 3**).

**Why (audit findings from current `dist/` and `src/`):**
- Unpacked component `dist/` is ~288–304 KB per system for 21 components before adding ~17–19 more.
- TypeScript's `experimentalDecorators: true` without helpers inlines a ~450 B `__decorate` helper into every single component file (~63 duplicated copies across 3 systems) and adds `lit/decorators.js` runtime overhead.
- `tsc` emits raw, indented, unminified CSS inside `css\`...\`` template literals, increasing both transfer bytes and CSS parse work.
- `ds-tooltip` attaches `document` `keydown` and `window` `scroll`/`resize` listeners on `connectedCallback` even while hidden, creating O(N) scroll overhead on pages with many tooltips.
- Without automated `test:size` and `test:perf` CI gates, regressions creep in silently as new components land.

Fixing the foundation first ensures every new component in Phases 2 and 3 is authored using the leaner pattern and automatically checked against budgets on its very first PR.

---

## Decision 5 — Strict Semver & Non-Breaking Evolution

**Decision:** All build, runtime, and packaging optimizations must remain strictly backwards-compatible (`minor` or `patch` releases).

**Why:** Per `AGENTS.md`, element tags (`hl-*`, `gl-*`, `il-*`), attributes/defaults, slots, `::part` names, dispatched events, `--<prefix>-*` CSS custom properties, and existing `exports` paths (`.`, `/css`, `/css-dark`, `/theme`) are public API.
- Adding per-component subpath exports (`./btn`, etc.) and `development`/`default` conditional exports is additive (`minor`).
- Switching from `@customElement`/`@property` decorators to Lit's `static properties` + `customElements.define` is an internal implementation change with zero public API impact.
- Never edit `"version": "0.0.0"` in package manifests; releases are stamped strictly by CI (`release.yml`).

---

## Decision 6 — System Aesthetic Invariants

New shared and signature components must honor each system's non-negotiable constraints:

- **Hardline (`hl-*`):** `0px` radii only; hard-cast offset shadows (zero blur); **strictly no gradients**; Inter for UI and JetBrains Mono for technical/status/metadata; 4px high-density grid; `#F0F0EC` paper + `#FF4F00` International Orange accent.
- **Glassline (`gl-*`):** Rounded geometry, translucent `backdrop-filter` vibrancy (`--gl-alias-vibrancy-*`), specular inset highlights, spring motion (`--gl-alias-transition-*`). **Performance constraint:** never animate `backdrop-filter` blur radius; animate only `transform`/`opacity`; use `contain: layout style` where it does not clip shadows or overlays; respect `prefers-reduced-motion`.
- **Inkline (`il-*`):** Typography-led (Source Serif 4 + Source Code Pro); hairline/heavy/double rules instead of shadows (zero box-shadows, blur, or gradients); `0px` corners (except radio dots and spinner full stops); true small caps (`all-small-caps`, never `text-transform: uppercase`); old-style proportional figures in running text and lining tabular figures in data; warm paper `#F7F3EA`, ink `#1C1A17`, oxblood `#8C1C2B`; WCAG AA contrast in light and warm-ink dark modes; measured fade/color motion only. All Inkline components must pass `packages/inkline-components/test/foundations/design-constraints.test.ts`.
