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
        font-family: var(--hl-disclosure-font, var(--hl-alias-font-ui, 'Inter', system-ui, sans-serif));
        color: var(--hl-alias-text-main, #1A1A1A);
      }

      :host([variant='bordered']) details {
        border: 1px solid var(--hl-disclosure-border, var(--hl-alias-surface-border, #1A1A1A));
        background: var(--hl-disclosure-bg, var(--hl-alias-surface-bg, #FFFFFF));
        box-shadow: var(--hl-disclosure-shadow, var(--hl-alias-shadow-1, 2px 2px 0px #000000));
      }

      :host([disabled]) {
        pointer-events: none;
        opacity: var(--hl-disclosure-disabled-opacity, var(--hl-alias-action-disabled-opacity, 0.4));
        cursor: not-allowed;
      }

      details {
        border-bottom: 1px solid var(--hl-disclosure-border, var(--hl-alias-surface-border, #1A1A1A));
      }

      summary {
        list-style: none;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--hl-alias-space-2, 8px);
        padding: var(--hl-disclosure-padding-y, 10px) var(--hl-disclosure-padding-x, 12px);
        font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
        font-size: var(--hl-disclosure-summary-size, 12px);
        font-weight: var(--hl-alias-font-weight-bold, 600);
        letter-spacing: var(--hl-alias-tracking-wide, 0.05em);
        text-transform: uppercase;
        cursor: pointer;
        user-select: none;
        background: var(--hl-disclosure-summary-bg, var(--hl-alias-surface-bg-alt, #F0F0EC));
        transition: background-color var(--hl-alias-transition-snappy, 100ms linear);
      }

      summary::-webkit-details-marker {
        display: none;
      }

      summary:hover {
        background: var(--hl-alias-surface-bg, #FFFFFF);
      }

      summary:focus-visible {
        outline: 2px solid var(--hl-global-color-accent, #FF4F00);
        outline-offset: -2px;
      }

      .indicator {
        font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
        font-size: 14px;
        line-height: 1;
        flex-shrink: 0;
        color: var(--hl-global-color-accent, #FF4F00);
      }

      .indicator::before {
        content: '+';
      }

      details[open] .indicator::before {
        content: '−';
      }

      .content {
        padding: var(--hl-disclosure-content-padding, 12px);
        border-top: 1px solid var(--hl-disclosure-border, var(--hl-alias-surface-border, #1A1A1A));
        font-size: 14px;
        line-height: 1.5;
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
        console.warn('<hl-disclosure>: avoid interactive elements inside slot="summary" (summary itself is a button).');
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

if (!customElements.get('hl-disclosure')) {
  customElements.define('hl-disclosure', DsDisclosure);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-disclosure': DsDisclosure;
  }
}
