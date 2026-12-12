import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

export class DsSelect extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
    :host {
      display: flex;
      align-items: stretch;
      border: 1px solid var(--hl-select-border, var(--hl-alias-surface-border, #1A1A1A));
      background: var(--hl-select-bg, var(--hl-alias-surface-bg-alt, #F0F0EC));
      box-shadow: none;
      transition:
        border-color var(--hl-alias-transition-smooth, 200ms ease),
        box-shadow var(--hl-alias-transition-smooth, 200ms ease);
    }
    :host(:focus-within) {
      border-color: #FF4F00;
      box-shadow: var(--hl-alias-shadow-accent, 2px 2px 0px #FF4F00);
    }
    :host([state='error']) {
      border-color: var(--hl-alias-status-error, #CC0000);
    }
    :host([state='error']:focus-within) {
      box-shadow: var(--hl-alias-shadow-error, 2px 2px 0px #CC0000);
    }
    :host([state='success']) {
      border-color: var(--hl-alias-status-success, #1A6B1A);
    }
    :host([disabled]) {
      pointer-events: none;
      opacity: var(--hl-select-disabled-opacity, var(--hl-alias-action-disabled-opacity, 0.4));
      cursor: not-allowed;
    }
    ::slotted(select) {
      width: 100%;
      background: transparent;
      border: none;
      outline: none;
      font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
      font-size: 13px;
      color: var(--hl-alias-text-main, #1A1A1A);
      padding: var(--hl-alias-input-padding, 8px);
      cursor: pointer;
      appearance: auto;
    }
  `,
  ];

  static properties: PropertyDeclarations = {
    state: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  declare state: 'default' | 'error' | 'success';
  declare disabled: boolean;

  constructor() {
    super();
    this.state = 'default';
    this.disabled = false;
  }

  render() {
    return html`<slot></slot>`;
  }
}

if (!customElements.get('hl-select')) {
  customElements.define('hl-select', DsSelect);
}

declare global {
  interface HTMLElementTagNameMap { 'hl-select': DsSelect; }
}
