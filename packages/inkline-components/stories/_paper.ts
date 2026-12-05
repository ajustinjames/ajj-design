import { html } from 'lit';

/**
 * Storybook decorator that sets inkline stories on the system's own paper and
 * ink (both theme-aware via `--il-alias-surface-page` / `--il-alias-text-main`),
 * in the serif text face with old-style figures. Scoped to inkline stories.
 */
export const paper = (story: () => unknown) => html`
  <div
    style="
      margin: -1rem;
      padding: 32px;
      min-height: 160px;
      box-sizing: border-box;
      background: var(--il-alias-surface-page, #F7F3EA);
      color: var(--il-alias-text-main, #1C1A17);
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-type-ui-size, 1rem);
      line-height: var(--il-alias-type-ui-line-height, 1.4);
      font-variant-numeric: var(--il-alias-font-feature-figures-text, oldstyle-nums proportional-nums);
      font-optical-sizing: auto;
    "
  >
    ${story()}
  </div>
`;
