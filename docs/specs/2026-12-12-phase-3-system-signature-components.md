# Phase 3: System-Signature Components & Scaffold Separation

- **Date:** 2026-12-12
- **Status:** Approved
- **Tracking Issue:** `#66` (https://github.com/ajustinjames/ajj-design/issues/66)
- **Depends On:** [Phase 1: Lightweight Runtime, Build Pipeline & Performance/Storage Gates](./2026-12-12-phase-1-lightweight-runtime-and-budgets.md)
- **Related:** [Architecture Decisions & Learnings](./2026-12-12-architecture-decisions-and-learnings.md), [Phase 2: Shared Core Components](./2026-12-12-phase-2-shared-core-components.md)

## Context & Why

Once the Shared Core covers standard application UI across all three systems, each design system should also offer **signature components** native to its domain and visual philosophy:
- **Hardline** excels at dense technical dashboards, hardware-inspired instrument panels, and developer consoles.
- **Glassline** excels at spatial, layered OS-style chrome floating over imagery or canvases.
- **Inkline** excels at long-form reading, journalism, essays, and literary publishing (first anticipated as a spin-off in `#48`).

Introducing system-exclusive components also requires updating `scripts/create-system.sh` so future design systems scaffold cleanly from the Shared Core without inheriting Hardline-specific components.

## Decisions & Rationale

1. **System-Exclusive by Design:** Signature components live only in their own package (`packages/<system>-components`), use their system's prefix (`hl-*`, `gl-*`, `il-*`), and are not forced onto the other systems.
2. **Same Engineering Discipline:** Signature components still follow the visual-shell architecture, Phase 1 lightweight build (`static properties`, subpath exports, shared styles, `size-budgets.json`), strict semver, and full test/screenshot/Storybook coverage.
3. **Clean Scaffold Boundary (`scripts/create-system.sh`):** Maintain an explicit manifest (or directory/list convention) distinguishing Shared Core components from Hardline-signature components so `create-system.sh` copies only the Shared Core into new systems and rewrites `index.ts` and `package.json` `exports` cleanly.
4. **Parallelizable Tracks:** Hardline, Glassline, and Inkline signature tracks are independent and can ship in separate PRs (triggering independent `minor` releases only for the system each PR modifies).

---

## System Signature Rosters

### Hardline (`hl-*`) — Industrial / Technical / Instrument UI
*Strict invariants: `0px` corners, hard-cast offset shadows, zero gradients, Inter + JetBrains Mono, 4px density grid, `#FF4F00` accent.*

| Component | Purpose | Slots & Key Attributes |
|---|---|---|
| **`hl-readout`** | Industrial telemetry stat / LCD metric block | `tone` (`default` \| `accent` \| `success` \| `error` \| `warning`), `size` (`sm` \| `md` \| `lg`); slots: `label`, default (tabular value), `unit`, `delta`. |
| **`hl-meter`** | Discrete segmented block gauge (industrial counterpart to `hl-progress`) | `value`, `max`, `segments` (default `10`), `tone`; renders sharp rectangular cells filling cleanly with solid color (no gradients). Accessible `role="meter"` or wrapping native `<meter>`. |
| **`hl-spec-list`** | High-density technical specification grid wrapping `<dl>` | `columns` (`1` \| `2`), `density` (`compact` \| `default`); crisp 1px cell borders, monospace keys (`<dt>`), tabular values (`<dd>`). |
| **`hl-code-block`** | Framed multi-line code/log viewer extending inline `hl-code` | `wrap` (boolean); inverted high-contrast header bar with `filename` / `lang` slot and `actions` slot (consumer-owned copy button), default `<pre><code>`. |
| **`hl-stepper`** | Numbered technical sequence (`01` / `02` / `03`) | `orientation` (`horizontal` \| `vertical`); sharp rectangular step nodes styled via `[aria-current="step"]` and `data-state="complete"`. |

### Glassline (`gl-*`) — Liquid Glass / Spatial / OS Chrome
*Strict invariants: vibrancy blur (`--gl-alias-vibrancy-*`), rounded geometry, specular rim highlights, spring transitions, GPU-safe compositor hygiene.*

| Component | Purpose | Slots & Key Attributes |
|---|---|---|
| **`gl-dock`** | Floating translucent capsule toolbar/action bar | `placement` (`bottom` \| `top` \| `inline`), `vibrancy` (`base` \| `strong`); pill-shaped glass surface with specular top rim for grouped icon/action controls. |
| **`gl-sheet`** | Translucent bottom or side drawer wrapping native `<dialog>` | `side` (`bottom` \| `right` \| `left`), `grabber` (boolean); strong vibrancy blur, rounded sheet corners, `header` / default / `footer` slots. |
| **`gl-hud`** | Compact floating translucent status pill (copied/volume/saved feedback over imagery) | `tone` (`default` \| `accent` \| `success` \| `warning` \| `error`); slots: `icon`, default. |
| **`gl-glass-panel`** | Vibrancy surface tuned for legible controls over rich photography/backdrops | `vibrancy` (`sm` \| `base` \| `strong`), `elevation` (`1` \| `2` \| `3`), `padding` (`none` \| `sm` \| `md` \| `lg`); `contain: layout style` for smooth scrolling. |
| **`gl-avatar-group`** | Overlapping circular avatar stack with translucent hairline cutouts | `size` (`sm` \| `md` \| `lg`), `overlap` (`sm` \| `md`); default slot for `gl-avatar` elements + optional `overflow` slot for a `+N` glass pill. |

### Inkline (`il-*`) — Editorial / Broadsheet / Literary Reading
*Strict invariants: typography-led (Source Serif 4 + Source Code Pro), hairline/heavy/double rules only (zero shadows, blur, or gradients), `0px` corners, true small caps, old-style text figures vs. tabular data figures, WCAG AA contrast, measured fade-only motion.*

| Component | Purpose | Slots & Key Attributes |
|---|---|---|
| **`il-blockquote`** | Editorial block quote & pull quote | `variant` (`block` \| `pull`); `block` uses a heavy ink/oxblood left rule, `pull` uses top & bottom double rules with larger italic serif; slots: default (`<blockquote>`), `attribution` (small caps). |
| **`il-figure`** | Editorial media container wrapping `<figure>` + `<figcaption>` | `bordered` (boolean hairline frame); italic caption + right-aligned small-caps `credit` slot. |
| **`il-byline`** | Article metadata strip (kicker, author, dateline, reading time) | `ruled` (boolean top/bottom hairlines); small-caps kicker, old-style figures for dates, middot separators. |
| **`il-masthead`** | Broadsheet headline stack | `align` (`left` \| `center`), `rule` (`hairline` \| `heavy` \| `double`); slots: `kicker` (small caps), default (display/headline), `deck` (italic/muted), `meta`. |
| **`il-sidenote`** | Scholarly footnote / margin note reference | `marker` (string/number), `placement` (`margin` \| `inline`); oxblood superscript reference paired with caption-scale note (collapses cleanly to inline on narrow viewports). |
| **`il-prose`** | Long-form reading container | `measure` (`narrow` \| `base` \| `wide`), `dropcap` (boolean); enforces `--il-alias-measure-*`, `1.6` line-height, and old-style proportional figures. |
| **`il-toc`** | Editorial table of contents / section index wrapping `<nav>` | `leaders` (`dotted` \| `hairline` \| `none`); aligns titles with right-aligned tabular lining numerals. |

---

## Scaffold Separation (`scripts/create-system.sh`)

- Define an explicit list/marker of Shared Core vs. system-signature components (for example, keeping signature components in a clearly documented block or `component-manifest.json` read by `scripts/create-system.sh`).
- When `scripts/create-system.sh <name> <prefix>` runs, it copies only the Shared Core components and generates clean `src/index.ts`, `package.json` `exports`, and `size-budgets.json` entries for the new system.
- Add a lightweight test (in `scripts/release-lib.test.mjs` or a dedicated scaffold smoke test) verifying that a freshly scaffolded system contains only Shared Core components and builds cleanly.

## Verification & Acceptance Criteria

- [ ] Each system's signature components ship with subpath exports, behavioral/a11y tests, light & dark screenshots, Storybook stories (including a full-page showcase story per system), and `size-budgets.json` entries.
- [ ] All Inkline signature components pass `packages/inkline-components/test/foundations/design-constraints.test.ts` (zero shadows/blur/gradients, zero `text-transform: uppercase`, WCAG AA contrast, reduced-motion compliance).
- [ ] Glassline signature components pass `pnpm test:perf` vibrancy scroll/layout budgets with zero animated `backdrop-filter` blur radii.
- [ ] `scripts/create-system.sh` excludes Hardline-signature components when scaffolding a new design system.
- [ ] `pnpm test`, `pnpm test:size`, `pnpm test:perf`, `pnpm release:dry-run`, and `pnpm build-storybook` pass.
