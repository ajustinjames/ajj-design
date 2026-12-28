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
        gap: var(--gl-pagination-gap, var(--gl-alias-space-1, 4px));
        --_gl-pg-size: 36px;
        --_gl-pg-px: 12px;
        --_gl-pg-font: var(--gl-alias-font-size-btn, 14px);
      }

      :host([hidden]) {
        display: none !important;
      }

      :host([size='sm']) {
        --_gl-pg-size: 28px;
        --_gl-pg-px: 9px;
        --_gl-pg-font: var(--gl-alias-font-size-btn-sm, 12px);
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
        min-inline-size: var(--_gl-pg-size);
        min-block-size: var(--_gl-pg-size);
        padding: 0 var(--_gl-pg-px);
        margin: 0;
        font-family: var(--gl-pagination-font, var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif));
        font-size: var(--_gl-pg-font);
        font-weight: var(--gl-alias-font-weight-medium, 510);
        font-variant-numeric: tabular-nums;
        background: var(--gl-pagination-bg, var(--gl-alias-surface-bg, rgba(255, 255, 255, 0.55)));
        color: var(--gl-pagination-color, var(--gl-alias-action-color, #1D1D1F));
        border: 1px solid var(--gl-pagination-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        border-radius: var(--gl-pagination-radius, var(--gl-alias-radius-full, 999px));
        -webkit-backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
        backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
        box-shadow: var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
        cursor: pointer;
        transition:
          background-color var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
          box-shadow       var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
          border-color     var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1));
      }

      ::slotted(span) {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-inline-size: var(--_gl-pg-size);
        min-block-size: var(--_gl-pg-size);
        color: var(--gl-alias-text-muted, rgba(60, 60, 67, 0.6));
        font-family: var(--gl-pagination-font, var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif));
        font-size: var(--_gl-pg-font);
        user-select: none;
        pointer-events: none;
      }

      ::slotted(:is(a, button):hover:not(:disabled):not([aria-disabled='true']):not([aria-current='page']):not(:focus-visible)) {
        background: var(--gl-alias-surface-bg-strong, rgba(255, 255, 255, 0.72));
        box-shadow:
          var(--gl-alias-shadow-0, 0 2px 8px rgba(0, 0, 0, 0.08)),
          var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
      }

      ::slotted(:is(a, button)[aria-current='page']) {
        background: var(--gl-pagination-active-bg, var(--gl-alias-action-bg-pressed, #0060DF));
        color: var(--gl-pagination-active-color, var(--gl-alias-action-color-primary, #FFFFFF));
        border-color: transparent;
        box-shadow:
          var(--gl-alias-shadow-0, 0 2px 8px rgba(0, 0, 0, 0.08)),
          var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
      }

      ::slotted(:is(a, button):focus-visible) {
        outline: none;
        border-color: var(--gl-global-color-accent, #0A84FF);
        box-shadow: var(--gl-alias-shadow-accent, 0 0 0 4px rgba(10, 132, 255, 0.35));
      }

      ::slotted(:is(a, button):disabled),
      ::slotted(:is(a, button)[aria-disabled='true']) {
        opacity: var(--gl-alias-action-disabled-opacity, 0.4);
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

if (!customElements.get('gl-pagination')) {
  customElements.define('gl-pagination', DsPagination);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-pagination': DsPagination;
  }
}
