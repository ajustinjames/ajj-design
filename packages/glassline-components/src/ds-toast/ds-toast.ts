import { LitElement, html, css, nothing, type PropertyDeclarations, type PropertyValues } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

export class DsToast extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        display: flex;
        align-items: flex-start;
        gap: var(--gl-alias-space-3, 12px);
        box-sizing: border-box;
        contain: layout style;
        max-inline-size: var(--gl-toast-max-width, 420px);
        padding: var(--gl-toast-padding, 14px 16px);
        --gl-toast-tone-color: var(--gl-alias-status-info, #0A84FF);
        background: var(--gl-toast-bg, var(--gl-alias-surface-bg-strong, rgba(255, 255, 255, 0.72)));
        color: var(--gl-toast-color, var(--gl-alias-text-main, #1D1D1F));
        border: 1px solid var(--gl-toast-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        border-radius: var(--gl-toast-radius, var(--gl-alias-radius-md, 16px));
        -webkit-backdrop-filter: var(--gl-alias-vibrancy-strong, blur(40px) saturate(200%));
        backdrop-filter: var(--gl-alias-vibrancy-strong, blur(40px) saturate(200%));
        box-shadow:
          var(--gl-toast-shadow, var(--gl-alias-shadow-2, 0 16px 48px rgba(0, 0, 0, 0.18))),
          var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
        font-family: var(--gl-toast-font, var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif));
        font-size: 14px;
        line-height: 1.45;
        letter-spacing: -0.01em;
      }

      :host([hidden]) {
        display: none !important;
      }

      :host([tone='success']) { --gl-toast-tone-color: var(--gl-alias-status-success, #30D158); }
      :host([tone='warning']) { --gl-toast-tone-color: var(--gl-alias-status-warning, #FFD60A); }
      :host([tone='error'])   { --gl-toast-tone-color: var(--gl-alias-status-error, #FF453A); }

      :host::before {
        content: '';
        flex-shrink: 0;
        inline-size: 8px;
        block-size: 8px;
        margin-block-start: 6px;
        border-radius: 50%;
        background: var(--gl-toast-tone-color, var(--gl-alias-status-info, #0A84FF));
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--gl-toast-tone-color, var(--gl-alias-status-info, #0A84FF)) 22%, transparent);
      }

      .content {
        flex: 1 1 auto;
        min-inline-size: 0;
        display: flex;
        flex-direction: column;
        gap: var(--gl-alias-space-1, 4px);
      }

      ::slotted([slot='header']) {
        font-weight: var(--gl-alias-font-weight-bold, 600);
        color: var(--gl-alias-text-main, #1D1D1F);
      }

      ::slotted([slot='action']) {
        flex-shrink: 0;
        align-self: center;
      }

      ::slotted([slot='dismiss']) {
        appearance: none;
        flex-shrink: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: 24px;
        block-size: 24px;
        padding: 0;
        margin: 0;
        background: transparent;
        border: 0;
        border-radius: var(--gl-alias-radius-full, 999px);
        color: var(--gl-alias-text-muted, rgba(60, 60, 67, 0.6));
        font-size: 14px;
        line-height: 1;
        cursor: pointer;
        transition:
          background-color var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
          color            var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
          box-shadow       var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1));
      }

      ::slotted([slot='dismiss']:hover) {
        background: var(--gl-alias-surface-bg-alt, rgba(255, 255, 255, 0.4));
        color: var(--gl-alias-text-main, #1D1D1F);
      }

      ::slotted([slot='dismiss']:focus-visible) {
        outline: none;
        box-shadow: var(--gl-alias-shadow-accent, 0 0 0 4px rgba(10, 132, 255, 0.35));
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

if (!customElements.get('gl-toast')) {
  customElements.define('gl-toast', DsToast);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-toast': DsToast;
  }
}
