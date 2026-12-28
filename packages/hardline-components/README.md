# @ajustinjames/hardline-components

Framework-agnostic Web Components for the Hardline industrial-material design system.

Hardline components are built with Lit and registered as `hl-*` custom elements. They are visual shells only: application state, routing, form submission, and data loading stay in the consuming app.

Live Storybook: https://ajustinjames.github.io/ajj-design/

## Install

```bash
npm install @ajustinjames/hardline-components @ajustinjames/hardline-tokens
```

## Usage

Import tokens first, then register the components:

```js
import '@ajustinjames/hardline-tokens/css';
import '@ajustinjames/hardline-components';
```

Use the registered custom elements in HTML:

```html
<hl-btn variant="primary">Save changes</hl-btn>

<hl-input label-for="project-name">
  <label slot="label">Project</label>
  <input id="project-name" value="Hardline" />
</hl-input>

<hl-alert tone="info">
  <span slot="header">Status</span>
  Build completed.
</hl-alert>
```

## Preventing layout shift

Until the JavaScript that defines them runs, custom elements render as unstyled inline elements, and the page shifts when they upgrade. If you render `hl-*` elements in your HTML, import the optional first-paint stylesheet with your page CSS so they take up the right space from first paint:

```css
@import '@ajustinjames/hardline-tokens/css';
@import '@ajustinjames/hardline-components/first-paint.css';
```

It covers `hl-alert`, `hl-btn`, `hl-card`, `hl-dialog`, `hl-error-message`, `hl-helper-text`, `hl-input`, `hl-kbd`, `hl-pagination`, `hl-popover`, `hl-select`, `hl-skeleton`, `hl-table` and `hl-tag`, and stops applying to each element once it is defined. `hl-tabs` and `hl-toast` aren't covered because their internal layout wrappers live inside their shadow roots. The rules are generated from the components' own styles.

Import this stylesheet before all other page CSS (and before any cascade layers of your own). Host and slotted rules sit in the `hl-first-paint` cascade layer so your page's CSS beats them just as it beats shadow styles after upgrade; `hl-table` cell rules sit outside the layer at `(0,0,1)` specificity so they beat `*` resets and still lose to `td { … }` overrides, matching the adopted stylesheet after upgrade. An `hl-alert` with a slotted header or actions is a close match rather than an exact one, because it draws those in its own markup. For sized `<hl-skeleton>` elements, set `style="--hl-skeleton-width: 120px; --hl-skeleton-height: 80px"` (rather than `width`/`height` attributes, which apply on upgrade) so the exact dimensions reserve space from first paint. Note that `<hl-dialog>` elements, and `<hl-popover>` elements without a `popover` attribute, stay hidden if JavaScript never loads.

## Styling

Components consume Hardline CSS custom properties with `--hl-*` names. Component-specific variables fall back to alias tokens, then hard-coded defaults.

```css
my-panel {
  --hl-btn-bg: #ff4f00;
  --hl-btn-color: #000000;
}
```

## Changelog and versioning

Release notes for every version are on [GitHub Releases](https://github.com/ajustinjames/ajj-design/releases): look for the `hardline-v<version>` releases (titled "hardline v<version>"). `@ajustinjames/hardline-tokens` and `@ajustinjames/hardline-components` are always released together at the same version; install matching versions.

This package follows strict semver. Element tags, attributes, slots, parts, events, CSS custom properties and export paths are public API: renaming or removing any of them is a major release. See the [versioning policy](https://github.com/ajustinjames/ajj-design/blob/main/AGENTS.md#versioning-policy).

## Development

```bash
pnpm --filter @ajustinjames/hardline-components build
pnpm --filter @ajustinjames/hardline-components test
```

Source files intentionally keep `ds-*` filenames and `Ds*` class names for now. The public custom element tags are `hl-*`.
