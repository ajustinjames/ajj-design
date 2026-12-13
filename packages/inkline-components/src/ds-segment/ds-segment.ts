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
        border-radius: 0;
        box-shadow: none;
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
        border-bottom: var(--il-alias-border-rule, 2px) solid transparent;
        border-radius: 0;
        box-shadow: none;
        background: transparent;
        cursor: pointer;
        transition:
          background-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
          border-color     var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
      }

      ::slotted(input[type='radio']:hover:not(:checked):not(:disabled)) {
        background: var(--il-segment-hover-bg, var(--il-alias-surface-bg-alt, #EFE8DA));
      }

      ::slotted(input[type='radio']:checked) {
        background: var(--il-segment-active-bg, var(--il-alias-surface-bg-alt, #EFE8DA));
        border-bottom-color: var(--il-segment-active-indicator, var(--il-alias-text-accent, #8C1C2B));
      }

      ::slotted(input[type='radio']:focus-visible) {
        outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
        outline-offset: -2px;
      }

      ::slotted(input[type='radio']:disabled) {
        z-index: 2;
        cursor: not-allowed;
        background: color-mix(in srgb, var(--il-alias-surface-page, #F7F3EA) 60%, transparent);
      }

      ::slotted(label) {
        position: relative;
        z-index: 1;
        pointer-events: none;
        user-select: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: var(--_il-seg-pad, 8px 14px);
        font-family: var(--il-segment-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
        font-size: var(--_il-seg-font, var(--il-alias-font-size-btn, 1rem));
        font-weight: var(--il-alias-font-weight-bold, 600);
        font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
        letter-spacing: var(--il-alias-tracking-wide, 0.06em);
        color: var(--il-segment-color, var(--il-alias-text-main, #1C1A17));
        white-space: nowrap;
      }
    `,
  ];

  render() {
    return html`<slot></slot>`;
  }
}

if (!customElements.get('il-segment')) {
  customElements.define('il-segment', DsSegment);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-segment': DsSegment;
  }
}
