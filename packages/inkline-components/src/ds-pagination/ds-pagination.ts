import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

export class DsPagination extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--il-pagination-gap, var(--il-alias-space-1, 4px));
        --_il-pg-size: 34px;
        --_il-pg-px: 10px;
        --_il-pg-font: var(--il-alias-font-size-btn, 1rem);
      }

      :host([hidden]) {
        display: none !important;
      }

      :host([size='sm']) {
        --_il-pg-size: 28px;
        --_il-pg-px: 8px;
        --_il-pg-font: var(--il-alias-font-size-btn-sm, 0.875rem);
      }

      nav {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: inherit;
        max-inline-size: 100%;
      }

      ::slotted(:is(a, button)) {
        appearance: none;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        min-inline-size: var(--_il-pg-size);
        min-block-size: var(--_il-pg-size);
        padding: 0 var(--_il-pg-px);
        margin: 0;
        font-family: var(--il-pagination-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
        font-size: var(--_il-pg-font);
        font-weight: var(--il-alias-font-weight-medium, 500);
        font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
        font-variant-numeric: var(--il-alias-font-feature-figures-data, lining-nums tabular-nums);
        letter-spacing: var(--il-alias-tracking-wide, 0.06em);
        background: transparent;
        color: var(--il-pagination-color, var(--il-alias-text-muted, #5E574C));
        border: 0;
        border-block-end: var(--il-alias-border-rule, 2px) solid transparent;
        border-radius: var(--il-pagination-radius, var(--il-alias-radius-default, 0px));
        box-shadow: none;
        cursor: pointer;
        transition:
          color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
          background-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
          border-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
      }

      ::slotted(span) {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        min-inline-size: var(--_il-pg-size);
        min-block-size: var(--_il-pg-size);
        padding: 0 var(--_il-pg-px);
        font-family: var(--il-pagination-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
        font-size: var(--_il-pg-font);
        font-variant-numeric: var(--il-alias-font-feature-figures-data, lining-nums tabular-nums);
        color: var(--il-alias-text-muted, #5E574C);
        user-select: none;
        pointer-events: none;
      }

      ::slotted(:is(a, button):hover:not(:disabled):not([aria-disabled='true']):not([aria-current='page'])) {
        color: var(--il-alias-text-accent, #8C1C2B);
        background: var(--il-alias-action-bg-hover, #EFE8DA);
      }

      ::slotted(:is(a, button)[aria-current='page']) {
        color: var(--il-pagination-active-color, var(--il-alias-text-main, #1C1A17));
        font-weight: var(--il-alias-font-weight-bold, 600);
        border-block-end-color: var(--il-pagination-active-border, var(--il-alias-rule-color-ink, #1C1A17));
      }

      ::slotted(:is(a, button):focus-visible) {
        outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
        outline-offset: var(--il-alias-focus-offset, 2px);
      }

      ::slotted(:is(a, button):disabled),
      ::slotted(:is(a, button)[aria-disabled='true']) {
        opacity: var(--il-alias-action-disabled-opacity, 0.45);
        pointer-events: none;
        cursor: not-allowed;
      }
    `,
  ];

  static properties: PropertyDeclarations = {
    size: { type: String, reflect: true },
    label: { type: String },
  };

  declare size: 'sm' | 'md';
  declare label: string;

  constructor() {
    super();
    this.size = 'md';
    this.label = 'Pagination';
  }

  render() {
    return html`<nav part="nav" aria-label=${this.label || 'Pagination'}><slot></slot></nav>`;
  }
}

if (!customElements.get('il-pagination')) {
  customElements.define('il-pagination', DsPagination);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-pagination': DsPagination;
  }
}
