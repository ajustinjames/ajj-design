import { LitElement, html, css, nothing, type PropertyDeclarations, type PropertyValues } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

export class DsToast extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        display: flex;
        align-items: flex-start;
        gap: var(--hl-alias-space-3, 12px);
        box-sizing: border-box;
        max-inline-size: var(--hl-toast-max-width, 420px);
        padding: var(--hl-toast-padding, 12px 16px);
        background: var(--hl-toast-bg, var(--hl-alias-surface-bg, #FFFFFF));
        color: var(--hl-toast-color, var(--hl-alias-text-main, #1A1A1A));
        border: 1px solid var(--hl-toast-border, var(--hl-alias-surface-border, #1A1A1A));
        border-inline-start: 4px solid var(--hl-toast-tone-color, var(--hl-alias-status-info, #1A1A1A));
        border-radius: var(--hl-toast-radius, var(--hl-alias-radius-default, 0px));
        box-shadow: var(--hl-toast-shadow, var(--hl-alias-shadow-2, 4px 4px 0px #000000));
        font-family: var(--hl-toast-font, var(--hl-alias-font-ui, 'Inter', system-ui, sans-serif));
        font-size: 14px;
        line-height: 1.45;
      }

      :host([hidden]) {
        display: none !important;
      }

      :host([tone='success']) {
        --hl-toast-tone-color: var(--hl-alias-status-success, #1A6B1A);
      }

      :host([tone='warning']) {
        --hl-toast-tone-color: var(--hl-alias-status-warning, #B85C00);
      }

      :host([tone='error']) {
        --hl-toast-tone-color: var(--hl-alias-status-error, #CC0000);
      }

      .content {
        flex: 1 1 auto;
        min-inline-size: 0;
        display: flex;
        flex-direction: column;
        gap: var(--hl-alias-space-1, 4px);
      }

      ::slotted([slot='header']) {
        font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
        font-size: var(--hl-alias-font-size-label, 11px);
        font-weight: var(--hl-alias-font-weight-bold, 600);
        text-transform: uppercase;
        letter-spacing: var(--hl-alias-tracking-wide, 0.05em);
        color: var(--hl-toast-tone-color, var(--hl-alias-status-info, #1A1A1A));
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
        padding: 2px 6px;
        margin: 0;
        color: var(--hl-alias-text-muted, #666666);
        font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
        font-size: 14px;
        line-height: 1;
        cursor: pointer;
        transition: color var(--hl-alias-transition-snappy, 100ms linear);
      }

      ::slotted([slot='dismiss']:hover) {
        color: var(--hl-alias-text-main, #1A1A1A);
      }

      ::slotted([slot='dismiss']:focus-visible) {
        outline: 2px solid var(--hl-global-color-accent, #FF4F00);
        outline-offset: 2px;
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

if (!customElements.get('hl-toast')) {
  customElements.define('hl-toast', DsToast);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-toast': DsToast;
  }
}
