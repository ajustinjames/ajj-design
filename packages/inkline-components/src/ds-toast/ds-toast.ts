import { LitElement, html, css, nothing, type PropertyDeclarations, type PropertyValues } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

export class DsToast extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        display: flex;
        align-items: flex-start;
        gap: var(--il-alias-space-3, 12px);
        box-sizing: border-box;
        max-inline-size: var(--il-toast-max-width, 420px);
        padding: var(--il-toast-padding, 12px 16px);
        --il-toast-tone-color: var(--il-alias-status-info, #284B7D);
        background: var(--il-toast-bg, var(--il-alias-surface-bg, #FBF8F2));
        color: var(--il-toast-color, var(--il-alias-text-main, #1C1A17));
        border: var(--il-alias-border-hairline, 1px) solid var(--il-toast-border, var(--il-alias-rule-color-strong, #7D7567));
        border-block-start: var(--il-alias-border-double, 3px) var(--il-alias-border-style-double, double) var(--il-toast-tone-color, var(--il-alias-status-info, #284B7D));
        border-radius: var(--il-toast-radius, var(--il-alias-radius-default, 0px));
        box-shadow: none;
        font-family: var(--il-toast-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
        font-size: var(--il-alias-type-ui-size, 1rem);
        line-height: var(--il-alias-type-ui-line-height, 1.4);
        font-variant-numeric: var(--il-alias-font-feature-figures-text, oldstyle-nums proportional-nums);
      }

      :host([hidden]) {
        display: none !important;
      }

      :host([tone='success']) { --il-toast-tone-color: var(--il-alias-status-success, #2E6A3A); }
      :host([tone='warning']) { --il-toast-tone-color: var(--il-alias-status-warning, #8A5700); }
      :host([tone='error'])   { --il-toast-tone-color: var(--il-alias-status-error, #B42318); }

      .content {
        flex: 1 1 auto;
        min-inline-size: 0;
        display: flex;
        flex-direction: column;
        gap: var(--il-alias-space-1, 4px);
      }

      ::slotted([slot='header']) {
        font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
        font-size: var(--il-alias-type-overline-size, 1rem);
        font-weight: var(--il-alias-type-overline-weight, 600);
        line-height: var(--il-alias-type-overline-line-height, 1.2);
        font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
        letter-spacing: var(--il-alias-tracking-wide, 0.06em);
        color: var(--il-toast-tone-color, var(--il-alias-status-info, #284B7D));
      }

      ::slotted([slot='action']) {
        flex-shrink: 0;
        align-self: center;
      }

      ::slotted([slot='dismiss']) {
        appearance: none;
        flex-shrink: 0;
        background: transparent;
        border: 0;
        border-radius: 0;
        box-shadow: none;
        padding: 2px 6px;
        margin: 0;
        color: var(--il-alias-text-muted, #5E574C);
        font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
        font-size: 1rem;
        line-height: 1;
        cursor: pointer;
        transition:
          color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
          background-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
      }

      ::slotted([slot='dismiss']:hover) {
        color: var(--il-alias-text-main, #1C1A17);
        background: var(--il-alias-action-bg-hover, #EFE8DA);
      }

      ::slotted([slot='dismiss']:focus-visible) {
        outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
        outline-offset: var(--il-alias-focus-offset, 2px);
      }
    `,
  ];

  static properties: PropertyDeclarations = {
    tone: { type: String, reflect: true },
    dismissible: { type: Boolean, reflect: true },
  };

  declare tone: 'info' | 'success' | 'warning' | 'error';
  declare dismissible: boolean;
  #ownRole = false;

  constructor() {
    super();
    this.tone = 'info';
    this.dismissible = false;
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) {
      this.#ownRole = true;
      this.setAttribute('role', this.tone === 'error' ? 'alert' : 'status');
    }
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('tone') && this.#ownRole && this.isConnected) {
      this.setAttribute('role', this.tone === 'error' ? 'alert' : 'status');
    }
  }

  render() {
    return html`
      <div class="content" part="content">
        <slot name="header"></slot>
        <slot></slot>
      </div>
      <slot name="action"></slot>
      ${this.dismissible ? html`<slot name="dismiss"></slot>` : nothing}
    `;
  }
}

if (!customElements.get('il-toast')) {
  customElements.define('il-toast', DsToast);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-toast': DsToast;
  }
}
