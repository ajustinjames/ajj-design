# First-Paint Stylesheet for Hardline

- **Date:** 2026-12-21
- **Status:** Implemented
- **Tracking Issue:** `#70` (section 3)

## Context & Why

Sites that define the components in the browser, without Lit SSR, paint `hl-*` elements as unstyled inline elements first, and the page shifts when they upgrade. `ajustinjames-v2` avoided this by copying about 250 lines of shadow styles into its own CSS, which would drift without warning on the next package update.

## Decisions & Rationale

- **Generated, not written.** `scripts/build-first-paint.mjs` reads each built component's `elementStyles` and rewrites `:host` and `::slotted()` as light-DOM selectors. A second hand-kept copy inside this repo would drift just the same.
- **One cascade layer, zero specificity.** Any page rule beats a shadow root's styles, even `* { padding: 0 }`. `:where()` alone doesn't reproduce that, because a zero-specificity page rule placed earlier would lose. The `hl-first-paint` layer does.
- **Rules are ordered by their original specificity**, since `:where()` flattens it. `hl-btn` relies on this for its disabled state.
- **Reflected defaults match when omitted.** `<hl-btn>` only gains `variant="default"` on upgrade, so that rule also matches `:not([variant])`.
- **Eight components**, the ones whose box comes from `:host` and `::slotted()`, plus `hl-alert`. Components drawn mostly inside their shadow root (such as `hl-toggle` or `hl-progress`) aren't covered.

## Learnings & Constraints

- Internal shadow elements have no light-DOM equivalent. An unmapped selector fails the build, so new internal markup can't be missed silently.
- `hl-alert` with a slotted header or actions is a close match, not an exact one.
- The generator is a hardline build step rather than part of `scripts/build-components.mjs`, which counts as a change to every system at release time.

## Contract & Architecture

Public API: the `@ajustinjames/hardline-components/first-paint.css` export and the `hl-first-paint` layer name. The rules inside may change in any release along with the components.

## Verification & Acceptance Criteria

`test/first-paint.test.ts` renders each component upgraded and undefined, and compares every computed style and box: on a bare page, under a reset, and with page-styled controls.
