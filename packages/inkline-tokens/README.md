# @ajustinjames/inkline-tokens

Design tokens for the Inkline editorial design system.

This package ships compiled CSS custom properties generated from the Inkline token source. Use it before loading `@ajustinjames/inkline-components` so components can read the `--il-*` variables.

Live Storybook: https://ajustinjames.github.io/ajj-design/

## Install

```bash
npm install @ajustinjames/inkline-tokens
```

## Usage

Import the default light token layer:

```js
import '@ajustinjames/inkline-tokens/css';
```

Import the dark token overrides when your app supports the dark theme:

```js
import '@ajustinjames/inkline-tokens/css-dark';
```

The package also exports the light CSS file from the package root:

```js
import '@ajustinjames/inkline-tokens';
```

## What's in it

Tokens follow the usual three tiers (`global`, `alias`, component) plus an `aliasDark` tier for the dark theme. Beyond colors, spacing and motion, Inkline adds typographic tokens:

| Group | Example | Purpose |
|---|---|---|
| `--il-alias-type-<role>-{size,line-height,weight,tracking}` | `--il-alias-type-headline-size` | Type scale: `display`, `headline`, `title`, `body`, `ui`, `caption`, `overline` |
| `--il-alias-font-{display,text,mono}` | `--il-alias-font-text` | Font family stacks (Source Serif 4, Source Code Pro) |
| `--il-alias-font-feature-*` | `--il-alias-font-feature-small-caps` | `font-variant-*` values for small caps, old-style text figures and lining tabular data figures |
| `--il-alias-line-height-*` | `--il-alias-line-height-snug` | Line heights from `tight` to `loose` |
| `--il-alias-measure-*` | `--il-alias-measure-base` | Line length (`45ch`, `66ch`, `75ch`) |
| `--il-alias-paragraph-*` | `--il-alias-paragraph-indent` | Paragraph spacing and indent |
| `--il-alias-border-*` | `--il-alias-border-double` | Rule weights (hairline, rule, double) and styles |
| `--il-alias-rule-color-*` | `--il-alias-rule-color-strong` | Hairline, strong (3:1 for control boundaries) and ink rule colors |

```css
article {
  max-width: var(--il-alias-measure-base);
  font: var(--il-alias-type-body-weight) var(--il-alias-type-body-size) / var(--il-alias-type-body-line-height) var(--il-alias-font-text);
  font-variant-numeric: var(--il-alias-font-feature-figures-text);
}
```

See the `@ajustinjames/inkline-components` README for loading the fonts with their small caps and old-style figures intact.

## Exports

- `@ajustinjames/inkline-tokens` - light theme CSS
- `@ajustinjames/inkline-tokens/css` - light theme CSS
- `@ajustinjames/inkline-tokens/css-dark` - dark theme CSS overrides
- `@ajustinjames/inkline-tokens/theme` - Tailwind `@theme` token output

## Changelog and versioning

Release notes for every version are on [GitHub Releases](https://github.com/ajustinjames/ajj-design/releases): look for the `inkline-v<version>` releases (titled "inkline v<version>"). `@ajustinjames/inkline-tokens` and `@ajustinjames/inkline-components` are always released together at the same version; install matching versions.

This package follows strict semver. Element tags, attributes, slots, parts, events, CSS custom properties and export paths are public API: renaming or removing any of them is a major release. See the [versioning policy](https://github.com/ajustinjames/ajj-design/blob/main/AGENTS.md#versioning-policy).

## Development

```bash
pnpm --filter @ajustinjames/inkline-tokens build
```

Token source lives in `tokens.json`; generated files are written to `dist/web/`.
