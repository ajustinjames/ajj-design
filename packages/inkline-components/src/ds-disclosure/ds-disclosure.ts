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
        font-family: var(--il-disclosure-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
        color: var(--il-alias-text-main, #1C1A17);
        border-radius: 0;
        box-shadow: none;
      }

      details {
        border-top: var(--il-alias-border-hairline, 1px) solid var(--il-disclosure-border, var(--il-alias-rule-color, #CBC2B1));
        border-bottom: var(--il-alias-border-hairline, 1px) solid var(--il-disclosure-border, var(--il-alias-rule-color, #CBC2B1));
        border-radius: 0;
        box-shadow: none;
      }

      :host([variant='bordered']) details {
        border: var(--il-alias-border-hairline, 1px) solid var(--il-disclosure-border, var(--il-alias-rule-color-strong, #7D7567));
        background: var(--il-disclosure-bg, var(--il-alias-surface-bg, #FBF8F2));
      }

      :host([disabled]) {
        pointer-events: none;
        opacity: var(--il-disclosure-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
        cursor: not-allowed;
      }

      summary {
        list-style: none;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--il-alias-space-3, 12px);
        padding: var(--il-disclosure-padding-y, 10px) var(--il-disclosure-padding-x, 12px);
        font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
        font-size: var(--il-disclosure-summary-size, var(--il-alias-type-overline-size, 1rem));
        font-weight: var(--il-alias-type-overline-weight, 600);
        font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
        letter-spacing: var(--il-alias-tracking-wide, 0.06em);
        color: var(--il-alias-text-main, #1C1A17);
        cursor: pointer;
        user-select: none;
        background: var(--il-disclosure-summary-bg, transparent);
        transition:
          color            var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
          background-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
      }

      summary::-webkit-details-marker {
        display: none;
      }

      summary:hover {
        color: var(--il-alias-text-accent, #8C1C2B);
      }

      summary:focus-visible {
        outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
        outline-offset: -2px;
      }

      .indicator {
        font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
        font-size: 1.125rem;
        line-height: 1;
        flex-shrink: 0;
        color: var(--il-alias-text-accent, #8C1C2B);
      }

      .indicator::before {
        content: '+';
      }

      details[open] .indicator::before {
        content: '−';
      }

      .content {
        padding: var(--il-disclosure-content-padding, 4px 12px 14px);
        max-inline-size: var(--il-alias-measure-base, 66ch);
        font-size: var(--il-alias-type-body-size, 1.125rem);
        line-height: var(--il-alias-type-body-line-height, 1.6);
        font-variant-numeric: var(--il-alias-font-feature-figures-text, oldstyle-nums proportional-nums);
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
        console.warn('<il-disclosure>: avoid interactive elements inside slot="summary" (summary itself is a button).');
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

if (!customElements.get('il-disclosure')) {
  customElements.define('il-disclosure', DsDisclosure);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-disclosure': DsDisclosure;
  }
}
