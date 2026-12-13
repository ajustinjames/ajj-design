import { LitElement, html, css } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

export class DsSegment extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-inline-size: 0;
      }

      ::slotted(input[type='radio']) {
        appearance: none;
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        margin: 0;
        z-index: 0;
        border: 1px solid transparent;
        border-radius: var(--gl-segment-radius, var(--gl-alias-radius-full, 999px));
        background: transparent;
        cursor: pointer;
        transition:
          background-color var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
          border-color     var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
          box-shadow       var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1));
      }

      ::slotted(input[type='radio']:hover:not(:checked):not(:disabled)) {
        background: var(--gl-segment-hover-bg, var(--gl-alias-surface-bg-alt, rgba(255, 255, 255, 0.40)));
      }

      ::slotted(input[type='radio']:checked) {
        background: var(--gl-segment-active-bg, var(--gl-alias-surface-bg-strong, rgba(255, 255, 255, 0.72)));
        border-color: var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35));
        box-shadow:
          var(--gl-alias-shadow-0, 0 2px 8px rgba(0, 0, 0, 0.08)),
          var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
      }

      ::slotted(input[type='radio']:focus-visible) {
        outline: none;
        border-color: var(--gl-global-color-accent, #0A84FF);
        box-shadow: var(--gl-alias-shadow-accent, 0 0 0 4px rgba(10, 132, 255, 0.35));
      }

      ::slotted(input[type='radio']:disabled) {
        z-index: 2;
        cursor: not-allowed;
        background: color-mix(in srgb, var(--gl-alias-surface-bg, rgba(255, 255, 255, 0.55)) 55%, transparent);
      }

      ::slotted(label) {
        position: relative;
        z-index: 1;
        pointer-events: none;
        user-select: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: var(--_gl-seg-pad, 7px 14px);
        font-family: var(--gl-segment-font, var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif));
        font-size: var(--_gl-seg-font, var(--gl-alias-font-size-btn, 14px));
        font-weight: var(--gl-alias-font-weight-medium, 510);
        letter-spacing: -0.01em;
        color: var(--gl-segment-color, var(--gl-alias-text-main, #1D1D1F));
        white-space: nowrap;
      }
    `,
  ];

  render() {
    return html`<slot></slot>`;
  }
}

if (!customElements.get('gl-segment')) {
  customElements.define('gl-segment', DsSegment);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-segment': DsSegment;
  }
}
