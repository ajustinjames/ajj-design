# First-Paint Stylesheet for Hardline

- **Date:** 2026-12-21
- **Status:** Implemented
- **Tracking Issue:** `#70` (section 3)

## Context & Why

Sites that define the components in the browser, without Lit SSR, paint `hl-*` elements as unstyled inline elements first, and the page shifts when they upgrade. `ajustinjames-v2` avoided this by copying about 250 lines of shadow styles into its own CSS, which would drift without warning on the next package update.

## Decisions & Rationale

- **Generated, not written.** `scripts/build-first-paint.mjs` reads each built component's `elementStyles` (and `lightStyles` where present) and rewrites `:host` and `::slotted()` as light-DOM selectors. A second hand-kept copy inside this repo would drift just the same.
- **One cascade layer for shadow rules, unlayered `(0,0,1)` for `lightStyles`.** Any page rule beats a shadow root's styles, even `* { padding: 0 }`; the `hl-first-paint` layer reproduces that. By contrast, `hl-table`'s adopted `lightStyles` sit outside layers after upgrade (beating `*` resets while losing to `td { … }`), so their first-paint rules sit outside the layer with `:not(x)` appended (`(0,0,1)` specificity) and expect `first-paint.css` to be imported before page CSS.
- **Rules are ordered by their original specificity**, since `:where()` flattens it. `hl-btn` relies on this for its disabled state.
- **Reflected defaults match when omitted.** `<hl-btn>` only gains `variant="default"` on upgrade, so that rule also matches `:not([variant])`.
- **Hidden-until-opened entries (`hl-dialog`, `hl-popover`).** Elements that render nothing in page flow until opened emit a single `display: none` rule before upgrade rather than mapping shadow internals (`hl-dialog` unconditionally, including `<hl-dialog open>` which upgrades into the top layer; `hl-popover` only for `:not([popover])` so elements with a native `popover` attribute remain browser-managed before JS loads).
- **Fourteen components:** `hl-alert`, `hl-btn`, `hl-card`, `hl-dialog`, `hl-error-message`, `hl-helper-text`, `hl-input`, `hl-kbd`, `hl-pagination`, `hl-popover`, `hl-select`, `hl-skeleton`, `hl-table`, and `hl-tag`. Components whose visible layout lives inside their shadow root (such as `hl-toggle`, `hl-progress`, or `hl-tabs`, where a light-DOM flex-wrap approximation shifts overflowing tablists worse than no coverage) and dynamically mounted overlays (`hl-toast`) aren't covered.

## Learnings & Constraints

- Internal shadow elements have no light-DOM equivalent. An unmapped shadow selector or a non-`:where()` `lightStyles` rule fails the build, so new internal markup can't be missed silently.
- `hl-alert` with a slotted header or actions is a close match, not an exact one.
- Sized `hl-skeleton` elements must pass `--hl-skeleton-width` / `--hl-skeleton-height` via inline `style` or CSS (not `width`/`height` attributes, which apply in `willUpdate`) to match from first paint.
- The generator is a hardline build step rather than part of `scripts/build-components.mjs`, which counts as a change to every system at release time.

## Contract & Architecture

Public API: the `@ajustinjames/hardline-components/first-paint.css` export and the `hl-first-paint` layer name. The rules inside may change in any release along with the components.

## Verification & Acceptance Criteria

`test/first-paint.test.ts` renders each component upgraded and undefined, and compares every computed style and box: on a bare page, under a reset, and with page-styled controls.
