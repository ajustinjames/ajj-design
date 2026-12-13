import { LitElement, html, css, nothing, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

declare global {
  // eslint-disable-next-line no-var
  var __DEV__: boolean | undefined;
}

export class DsDisclosure extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        display: block;
        font-family: var(--gl-disclosure-font, var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif));
        color: var(--gl-alias-text-main, #1D1D1F);
      }

      details {
        border-radius: var(--gl-disclosure-radius, var(--gl-alias-radius-md, 16px));
        overflow: hidden;
      }

      :host([variant='bordered']) details {
        border: 1px solid var(--gl-disclosure-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        background: var(--gl-disclosure-bg, var(--gl-alias-surface-bg, rgba(255, 255, 255, 0.55)));
        -webkit-backdrop-filter: var(--gl-alias-vibrancy-base, blur(20px) saturate(180%));
        backdrop-filter: var(--gl-alias-vibrancy-base, blur(20px) saturate(180%));
        box-shadow:
          var(--gl-disclosure-shadow, var(--gl-alias-shadow-0, 0 2px 8px rgba(0, 0, 0, 0.08))),
          var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
      }

      :host([disabled]) {
        pointer-events: none;
        opacity: var(--gl-disclosure-disabled-opacity, var(--gl-alias-action-disabled-opacity, 0.4));
        cursor: not-allowed;
      }

      summary {
        list-style: none;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--gl-alias-space-2, 8px);
        padding: var(--gl-disclosure-padding-y, 12px) var(--gl-disclosure-padding-x, 16px);
        font-size: var(--gl-disclosure-summary-size, 14px);
        font-weight: var(--gl-alias-font-weight-bold, 600);
        letter-spacing: -0.01em;
        cursor: pointer;
        user-select: none;
        border-radius: var(--gl-disclosure-radius, var(--gl-alias-radius-sm, 10px));
        background: var(--gl-disclosure-summary-bg, transparent);
        transition: background-color var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1));
      }

      summary::-webkit-details-marker {
        display: none;
      }

      summary:hover {
        background: var(--gl-alias-surface-bg-alt, rgba(255, 255, 255, 0.40));
      }

      summary:focus-visible {
        outline: none;
        box-shadow: var(--gl-alias-shadow-accent, 0 0 0 4px rgba(10, 132, 255, 0.35));
      }

      .indicator {
        inline-size: 16px;
        block-size: 16px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        color: var(--gl-alias-text-muted, rgba(60, 60, 67, 0.6));
        transition: transform var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1));
      }

      .indicator::before {
        content: '';
        inline-size: 6px;
        block-size: 6px;
        border-right: 1.5px solid currentColor;
        border-bottom: 1.5px solid currentColor;
        transform: rotate(-45deg);
      }

      :host(:dir(rtl)) .indicator::before {
        transform: rotate(135deg);
      }

      details[open] .indicator {
        transform: rotate(90deg);
      }

      :host(:dir(rtl)) details[open] .indicator {
        transform: rotate(-90deg);
      }

      .content {
        padding: var(--gl-disclosure-content-padding, 4px 16px 14px);
        font-size: 14px;
        line-height: 1.5;
        color: var(--gl-alias-text-main, #1D1D1F);
      }
    `,
  ];

  static properties: PropertyDeclarations = {
    open: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    variant: { type: String, reflect: true },
  };

  declare open: boolean;
  declare disabled: boolean;
  declare variant: 'default' | 'bordered';

  constructor() {
    super();
    this.open = false;
    this.disabled = false;
    this.variant = 'default';
  }

  #onToggle = (e: Event): void => {
    const details = e.currentTarget as HTMLDetailsElement;
    if (this.disabled && details.open) {
      details.open = false;
      return;
    }
    if (this.open !== details.open) {
      this.open = details.open;
    }
    const te = e as ToggleEvent;
    this.dispatchEvent(new ToggleEvent('toggle', { newState: te.newState, oldState: te.oldState }));
  };

  #onSummaryClick = (e: Event): void => {
    if (this.disabled) {
      e.preventDefault();
    }
  };

  #checkSummarySlot = (): void => {
    if (globalThis.__DEV__ === false) return;
    const summaryNodes = this.querySelectorAll('[slot="summary"]');
    for (const node of summaryNodes) {
      if (node.matches('a, button, input, select, textarea') || node.querySelector('a, button, input, select, textarea')) {
        console.warn('<gl-disclosure>: avoid interactive elements inside slot="summary" (summary itself is a button).');
        break;
      }
    }
  };

  render() {
    return html`
      <details ?open=${this.open} @toggle=${this.#onToggle}>
        <summary
          part="summary"
          aria-disabled=${this.disabled ? 'true' : nothing}
          tabindex=${this.disabled ? '-1' : nothing}
          @click=${this.#onSummaryClick}
        >
          <slot name="summary" @slotchange=${this.#checkSummarySlot}></slot>
          <span class="indicator" part="indicator" aria-hidden="true"></span>
        </summary>
        <div class="content" part="content">
          <slot></slot>
        </div>
      </details>
    `;
  }
}

if (!customElements.get('gl-disclosure')) {
  customElements.define('gl-disclosure', DsDisclosure);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-disclosure': DsDisclosure;
  }
}
