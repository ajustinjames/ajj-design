# @ajustinjames/inkline-components

Framework-agnostic Web Components for the Inkline editorial design system.

Inkline is typography-led and reading-first: think broadsheet newspaper or literary magazine, not a web app. Hierarchy comes from type size, weight and style; things are separated with hairline and double rules instead of shadows; labels and metadata are set in true small caps.

Inkline components are built with Lit and registered as `il-*` custom elements. They are visual shells only: application state, routing, form submission, and data loading stay in the consuming app. They share the same 21 components and the same attribute, slot and event API as the other ajj-design systems.

Live Storybook: https://ajustinjames.github.io/ajj-design/

## Install

```bash
npm install @ajustinjames/inkline-components @ajustinjames/inkline-tokens
```

## Usage

Import tokens first, then register the components:

```js
import '@ajustinjames/inkline-tokens/css';
import '@ajustinjames/inkline-tokens/css-dark'; // optional dark theme
import '@ajustinjames/inkline-components';
```

Use the registered custom elements in HTML:

```html
<il-btn variant="primary">
  <button type="submit">Subscribe</button>
</il-btn>

<il-input label-for="email">
  <label slot="label">Email</label>
  <input id="email" type="email" />
</il-input>

<il-alert tone="info">
  <span slot="header">Correction</span>
  An earlier version of this article misstated a figure.
</il-alert>
```

## Fonts

Inkline is designed around [Source Serif 4](https://github.com/adobe-fonts/source-serif) (display and text) and [Source Code Pro](https://github.com/adobe-fonts/source-code-pro) (code). The packages don't ship font files; load them in your app.

Load Source Serif 4 from Adobe's release build (self-host it, or use a CDN that serves the upstream files). The copies served by Google Fonts and Fontsource are subset without small caps (`smcp`, `c2sc`) and old-style figures (`onum`), which Inkline uses for labels, buttons, badges and running text. With a subset font the browser fakes small caps by shrinking capitals, and figures fall back to lining.

```css
@font-face {
  font-family: 'Source Serif 4';
  font-style: normal;
  font-weight: 200 900;
  font-display: swap;
  src: url('/fonts/SourceSerif4Variable-Roman.ttf.woff2') format('woff2');
}
@font-face {
  font-family: 'Source Serif 4';
  font-style: italic;
  font-weight: 200 900;
  font-display: swap;
  src: url('/fonts/SourceSerif4Variable-Italic.ttf.woff2') format('woff2');
}
```

Source Code Pro needs no special features, so any source works, including Google Fonts. Without the fonts, the token stacks fall back to Charter, Cambria or Georgia and to the platform monospace.

## Design constraints

- **Rules, not shadows.** No box shadows, blur or gradients. Card elevation is rule weight: `1` is a hairline frame, `2` adds a heavy ink rule on top, `3` is a double-rule frame.
- **Square corners.** Radii are `0px`; radio buttons are the one round control.
- **Small caps, not uppercase**, for labels, buttons, badges, breadcrumbs and alert headers.
- **Old-style figures in text, lining tabular figures in data.**
- **One accent.** Oxblood (`#8C1C2B`) on warm paper (`#F7F3EA`) and near-black ink (`#1C1A17`). The dark theme inverts to warm ink paper, not neutral gray.
- **Measured motion.** Short fades and color changes only; all of it is disabled under `prefers-reduced-motion`.

## Styling

Components consume Inkline CSS custom properties with `--il-*` names. Component-specific variables fall back to alias tokens, then hard-coded defaults.

```css
my-panel {
  --il-btn-bg: #8c1c2b;
  --il-btn-color: #f7f3ea;
}

/* A double rule */
il-divider.double {
  --il-divider-style: double;
  --il-divider-width: 3px;
}
```

## Changelog and versioning

Release notes for every version are on [GitHub Releases](https://github.com/ajustinjames/ajj-design/releases): look for the `inkline-v<version>` releases (titled "inkline v<version>"). `@ajustinjames/inkline-tokens` and `@ajustinjames/inkline-components` are always released together at the same version; install matching versions.

This package follows strict semver. Element tags, attributes, slots, parts, events, CSS custom properties and export paths are public API: renaming or removing any of them is a major release. See the [versioning policy](https://github.com/ajustinjames/ajj-design/blob/main/AGENTS.md#versioning-policy).

## Development

```bash
pnpm --filter @ajustinjames/inkline-components build
pnpm --filter @ajustinjames/inkline-components test
```

Source files intentionally keep `ds-*` filenames and `Ds*` class names for now. The public custom element tags are `il-*`.
