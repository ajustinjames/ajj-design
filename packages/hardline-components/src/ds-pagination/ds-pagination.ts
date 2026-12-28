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
        gap: var(--hl-pagination-gap, var(--hl-alias-space-1, 4px));
        --_hl-pg-size: 36px;
        --_hl-pg-px: 10px;
        --_hl-pg-font: var(--hl-alias-font-size-btn, 12px);
      }

      :host([hidden]) {
        display: none !important;
      }

      :host([size='sm']) {
        --_hl-pg-size: 28px;
        --_hl-pg-px: 8px;
        --_hl-pg-font: var(--hl-alias-font-size-btn-sm, 10px);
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
        min-inline-size: var(--_hl-pg-size);
        min-block-size: var(--_hl-pg-size);
        padding: 0 var(--_hl-pg-px);
        margin: 0;
        font-family: var(--hl-pagination-font, var(--hl-alias-font-technical, 'JetBrains Mono', monospace));
        font-size: var(--_hl-pg-font);
        font-weight: var(--hl-alias-font-weight-bold, 600);
        letter-spacing: var(--hl-alias-tracking-wide, 0.05em);
        text-transform: uppercase;
        font-variant-numeric: tabular-nums;
        background: var(--hl-pagination-bg, var(--hl-alias-action-bg, #FFFFFF));
        color: var(--hl-pagination-color, var(--hl-alias-action-color, #1A1A1A));
        border: 1px solid var(--hl-pagination-border, var(--hl-alias-action-border, #1A1A1A));
        border-radius: var(--hl-pagination-radius, var(--hl-alias-radius-default, 0px));
        box-shadow: var(--hl-alias-shadow-0, 1px 1px 0px #000000);
        cursor: pointer;
        transition:
          background-color var(--hl-alias-transition-snappy, 100ms linear),
          box-shadow var(--hl-alias-transition-snappy, 100ms linear);
      }

      ::slotted(span) {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-inline-size: var(--_hl-pg-size);
        min-block-size: var(--_hl-pg-size);
        font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
        font-size: var(--_hl-pg-font);
        color: var(--hl-alias-text-muted, #666666);
        user-select: none;
        pointer-events: none;
      }

      ::slotted(:is(a, button):hover:not(:disabled):not([aria-disabled='true']):not([aria-current='page'])) {
        background: var(--hl-alias-surface-bg-alt, #F0F0EC);
        box-shadow: var(--hl-alias-shadow-1, 2px 2px 0px #000000);
      }

      ::slotted(:is(a, button)[aria-current='page']) {
        background: var(--hl-pagination-active-bg, var(--hl-alias-text-main, #1A1A1A));
        color: var(--hl-pagination-active-color, var(--hl-alias-surface-bg, #FFFFFF));
        border-color: var(--hl-pagination-active-border, var(--hl-global-color-accent, #FF4F00));
        box-shadow: inset 0 -3px 0 var(--hl-global-color-accent, #FF4F00), var(--hl-alias-shadow-1, 2px 2px 0px #000000);
      }

      ::slotted(:is(a, button):focus-visible) {
        outline: 2px solid var(--hl-global-color-accent, #FF4F00);
        outline-offset: 2px;
      }

      ::slotted(:is(a, button):disabled),
      ::slotted(:is(a, button)[aria-disabled='true']) {
        opacity: var(--hl-alias-action-disabled-opacity, 0.4);
        pointer-events: none;
        cursor: not-allowed;
        box-shadow: none;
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

if (!customElements.get('hl-pagination')) {
  customElements.define('hl-pagination', DsPagination);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-pagination': DsPagination;
  }
}
