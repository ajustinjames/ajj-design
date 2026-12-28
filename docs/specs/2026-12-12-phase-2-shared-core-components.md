# Phase 2: Shared Core Component Expansion (All 3 Systems)

- **Date:** 2026-12-12
- **Status:** Implemented
- **Tracking Issue:** `#65` (https://github.com/ajustinjames/ajj-design/issues/65)
- **Depends On:** [Phase 1: Lightweight Runtime, Build Pipeline & Performance/Storage Gates](./2026-12-12-phase-1-lightweight-runtime-and-budgets.md)
- **Related:** [Architecture Decisions & Learnings](./2026-12-12-architecture-decisions-and-learnings.md)

## Context & Why

All three systems (`hardline`, `glassline`, `inkline`) currently ship the same 21 foundational atoms. Real applications quickly hit missing essentials — multiline text inputs, range sliders, collapsible disclosures, modal dialogs, data tables, tab bars, popovers/menus, segmented switches, keyboard keycaps, loading skeletons, toasts, and pagination.

Adding these 12 components to the **Shared Core** closes those gaps while keeping a single predictable API across all three design systems.

## Decisions & Rationale

1. **Strict Shared-Core API Parity:** Every component in Phase 2 ships in `hardline` (`hl-*`), `glassline` (`gl-*`), and `inkline` (`il-*`) with identical tag suffixes, attributes, defaults, slots, `::part` names, and events.
2. **Native HTML First:** Wherever a native HTML primitive exists (`<textarea>`, `<input type="range">`, `<details>`/`<summary>`, `<dialog>`, `<table>`, `<nav>`, `<kbd>`, Popover API), the component wraps it as a visual shell rather than re-implementing browser focus/a11y/top-layer mechanics in JS.
3. **Ship in Three Focused Batches (2A → 2B → 2C):** Grouping by architectural complexity keeps PRs reviewable, isolates risk (native top-layer and composite keyboard navigation come after simple form/disclosure shells), and ensures each batch passes `test:size` and `test:perf` before moving on.
4. **Built on Phase 1 Patterns:** Every new component uses native `static properties`, guarded `customElements.define`, shared `CSSResult` partials, a dedicated subpath export (`./<name>`), explicit barrel import + export in `src/index.ts`, and an entry in `size-budgets.json`.

---

## Component Batches & Contracts

### Batch 2A — Zero-State Form & Disclosure Shells

| Component | Native Element / Pattern | Key Attributes & Slots |
|---|---|---|
| **`*-textarea`** | Wraps `<textarea>` (stacked header label bar, idempotent `slotchange` + `connectedCallback` label wiring) | `state` (`default` \| `error` \| `success`), `resize` (`vertical` \| `none` \| `both`, default `vertical`), `disabled`, `label-for`; slots: `label`, default (`<textarea>`). |
| **`*-slider`** | Transparent full-overlay `<input type="range">` + shadow track/fill/thumb (`SlottedInputController` + `MutationObserver`, logical RTL props) | `disabled`, `size` (`sm` \| `md`), `show-ticks` (boolean, capped at 41 `<span>` ticks — zero gradients); slots: `label`, default (`<input type="range">`), `value`. |
| **`*-disclosure`** | Shadow native `<details>` + `<summary>` (re-dispatches non-bubbling `ToggleEvent` `toggle` from host) | `open` (boolean), `variant` (`default` \| `bordered`), `disabled`; slots: `summary`, default. |
| **`*-segmented-control`** + **`*-segment`** | Two-tag zero-JS composition: group shell + item shell (`appearance: none` slotted `<input type="radio">` behind `<label>` so all states use live native pseudo-classes) | Group: `size` (`sm` \| `md`), `full-width` (boolean), `disabled`; Segment: wraps `<input type="radio">` + `<label for>`. |

### Batch 2B — Top-Layer & Structured Data Shells

| Component | Native Element / Pattern | Key Attributes & Slots |
|---|---|---|
| **`*-dialog`** | Shadow `<dialog>` (re-dispatches `close` & cancelable `cancel`, intercepts slotted `<form method="dialog">`, closes on disconnect) | `open` (boolean), `size` (`sm` \| `md` \| `lg`), `closedby` (`any` \| `closerequest` \| `none`), `label`; methods `show()`, `showModal()`, `close(rv?)`, `requestClose(rv?)`, `returnValue`; slots: `header`, default, `footer`. |
| **`*-popover`** | Host is the native `[popover]` element (`popover="auto"` default in `connectedCallback`, CSS Anchor Positioning + lazy `AbortController`/`rAF` fallback) | `placement` (`bottom-start` \| `bottom-end` \| `top-start` \| `top-end`), `variant` (`panel` \| `menu`), `for` (fallback anchor); native `showPopover()`/`hidePopover()`/`togglePopover()` & `beforetoggle`/`toggle`; menu keyboard roving focus. |
| **`*-table`** | Host scroll container + idempotent adopted light-DOM `CSSStyleSheet` (`static lightStyles`, type-only child combinators, zero global CSS import needed) | `density` (`compact` \| `default`), `striped` (boolean), `sticky-header` (boolean); wraps native `<table>`. |
| **`*-tabs`** | Shadow `role="tablist"` (`<slot name="tab">`) + default panel slot; RTL-aware ArrowLeft/ArrowRight/Home/End roving focus, consumer owns selection & `[hidden]` | `variant` (`line` \| `enclosed`), `size` (`sm` \| `md`), `label` (tablist `aria-label`); slots: `tab`, default. |

### Batch 2C — Utility & Feedback Atoms

| Component | Native Element / Pattern | Key Attributes & Slots |
|---|---|---|
| **`*-kbd`** | Pure `:host` visual shell wrapping inline text or slotted `<kbd>` (zero shadow wrappers, zero state) | `size` (`sm` \| `md`, default `md`); default slot. |
| **`*-skeleton`** | Pure `:host` presentational placeholder (`aria-hidden="true"` default in `connectedCallback`, CSS custom properties `--_w`/`--_h`, zero gradients) | `shape` (`text` \| `block` \| `circle`, default `text`; `0px` radius preserved in Hardline & Inkline), `width`, `height`, `animated` (boolean, default `false`, gated on `prefers-reduced-motion: no-preference`). |
| **`*-toast`** | Visual shell for transient notifications (`role="status"` default or `"alert"` for `tone="error"`, kept in sync when `tone` changes unless consumer sets an explicit `role`; zero timers/state) | `tone` (`info` \| `success` \| `warning` \| `error`, default `info`), `dismissible` (boolean, default `false`); slots: `header`, default, `action`, `dismiss`; `::part(content)`. Consumer owns queue and timers; if mounted inside an outer `aria-live` container, set `role="none"` on the toast so screen readers do not double-announce. |
| **`*-pagination`** | Shadow `<nav part="nav" aria-label>` wrapping live `<slot>` of `<a>`, `<button>`, and `<span>` ellipsis items (zero JS cloning) | `size` (`sm` \| `md`, default `md`), `label` (default `'Pagination'`); styles `[aria-current="page"]`, `:disabled` / `[aria-disabled="true"]`, and focus rings. |

---

## Cross-System Aesthetic Translation

| Component | Hardline (`hl-*`) | Glassline (`gl-*`) | Inkline (`il-*`) |
|---|---|---|---|
| `textarea` | Carved `#F0F0EC` idle → `#FFFFFF` focus, `0px`, 1px border | Frosted translucent well, rounded corners, accent focus halo | Warm paper surface, hairline frame, comfortable `1.6` leading |
| `slider` | Square track & rectangular `#FF4F00` thumb with offset shadow | Frosted pill track, translucent glass thumb with specular rim | Thin ink rule track, sharp vertical tick or oxblood square thumb |
| `disclosure` | Sharp bordered header with monospace `+`/`−` or `▸` indicator | Rounded glass panel with smooth spring chevron rotation | Hairline top/bottom rules, small-caps summary, quiet fade |
| `segmented-control` | Sharp joined cells, raised `surface-bg` active cell with offset shadow + orange bottom bar | Frosted glass track with specular floating active capsule | Hairline-ruled frame with heavy ink bottom border on active segment, small caps |
| `dialog` | Hard-cast heavy offset shadow, sharp 1px border, flat dim backdrop | Strong vibrancy blur surface (`--gl-alias-vibrancy-strong`), specular rim | Double-rule frame on warm paper, understated dim backdrop, no shadow |
| `table` | High-density 4px grid, crisp 1px borders, mono headers | Rounded translucent container, hairline row dividers | Broadsheet table: horizontal hairline rules only, heavy top/bottom rules, small-caps headers, tabular lining figures |
| `kbd` | Mechanical keycap with `1px 1px 0` hard offset shadow, JetBrains Mono | Soft translucent rounded keycap with inset top highlight | Hairline-boxed `Source Code Pro` keycap, no shadow |
| `skeleton` | Flat high-contrast `#E2E2DC` block, `0px`, no gradient shimmer | Rounded frosted pulse respecting `prefers-reduced-motion` | Warm paper-alt block, gentle opacity fade only |

## Learnings & Constraints

- **No invalid `::slotted()` pseudo-elements (Learning from `#22`):** `::slotted(input)::webkit-slider-thumb` and similar pseudo-element chains after `::slotted()` are invalid in CSS. For `slider` and `table`, either style via a light-DOM token/part contract or keep visual chrome on shadow elements/CSS variables verified in Chromium tests.
- **No gradients in Hardline or Inkline:** `skeleton` must not use `linear-gradient` shimmers in Hardline or Inkline; use subtle opacity pulses or solid stepped blocks instead.
- **Dark mode contrast (`#10`, `#11`, `#21`):** Every new component must be verified in both light and dark themes with WCAG AA text contrast (4.5:1) and 3:1 control border contrast.
- **Storybook & `ds-*` filenames:** Keep `src/ds-<name>/ds-<name>.ts`, `test/ds-<name>.test.ts`, `test/ds-<name>.screenshot.ts`, and `stories/ds-<name>.stories.ts` conventions across all three systems.

## Verification & Acceptance Criteria

Per batch (2A, 2B, 2C), before merging:
- [x] All components in the batch are implemented across `hardline`, `glassline`, and `inkline` with identical public APIs.
- [x] Each component has behavioral/a11y tests (`web-test-runner`), screenshot tests, and Storybook stories.
- [x] Each component is exported both in `src/index.ts` (explicit side-effect import + re-export) and as a subpath export in `package.json`.
- [x] `pnpm test`, `pnpm test:size`, `pnpm test:perf`, `pnpm release:dry-run`, and `pnpm build-storybook` pass.
- [x] Inkline batch passes `packages/inkline-components/test/foundations/design-constraints.test.ts`.
