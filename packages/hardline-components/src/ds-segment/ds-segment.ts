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
        border: 0;
        border-radius: 0;
        background: transparent;
        cursor: pointer;
        transition:
          background-color var(--hl-alias-transition-snappy, 100ms linear),
          box-shadow var(--hl-alias-transition-snappy, 100ms linear);
      }

      ::slotted(input[type='radio']:hover:not(:checked):not(:disabled)) {
        background: var(--hl-segment-hover-bg, color-mix(in srgb, var(--hl-alias-surface-bg, #FFFFFF) 60%, transparent));
      }

      ::slotted(input[type='radio']:checked) {
        background: var(--hl-segment-active-bg, var(--hl-alias-surface-bg, #FFFFFF));
        box-shadow: inset 0 -3px 0 var(--hl-segment-active-indicator, var(--hl-global-color-accent, #FF4F00));
      }

      ::slotted(input[type='radio']:focus-visible) {
        outline: 2px solid var(--hl-global-color-accent, #FF4F00);
        outline-offset: -2px;
      }

      ::slotted(input[type='radio']:disabled) {
        z-index: 2;
        cursor: not-allowed;
        background: color-mix(in srgb, var(--hl-alias-surface-bg-alt, #F0F0EC) 60%, transparent);
      }

      ::slotted(label) {
        position: relative;
        z-index: 1;
        pointer-events: none;
        user-select: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: var(--_hl-seg-pad, 8px 14px);
        font-family: var(--hl-segment-font, var(--hl-alias-font-technical, 'JetBrains Mono', monospace));
        font-size: var(--_hl-seg-font, var(--hl-alias-font-size-btn, 12px));
        font-weight: var(--hl-alias-font-weight-bold, 600);
        letter-spacing: var(--hl-alias-tracking-wide, 0.05em);
        text-transform: uppercase;
        color: var(--hl-segment-color, var(--hl-alias-text-main, #1A1A1A));
        white-space: nowrap;
      }
    `,
  ];

  render() {
    return html`<slot></slot>`;
  }
}

if (!customElements.get('hl-segment')) {
  customElements.define('hl-segment', DsSegment);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-segment': DsSegment;
  }
}
