import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('il-select')
export class DsSelect extends LitElement {
  static styles = css`
    :host {
      display: flex;
      align-items: stretch;
      border: var(--il-alias-border-hairline, 1px) solid var(--il-select-border, var(--il-alias-input-border, #7D7567));
      border-radius: 0;
      background: var(--il-select-bg, var(--il-alias-input-bg, #FBF8F2));
      box-shadow: none;
      outline: var(--il-alias-border-hairline, 1px) solid transparent;
      outline-offset: 0;
      transition:
        border-color  var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
        outline-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
    }
    :host(:focus-within) {
      border-color: var(--il-alias-focus-color, #8C1C2B);
      outline-color: var(--il-alias-focus-color, #8C1C2B);
    }
    :host([state='error']) {
      border-color: var(--il-alias-status-error, #B42318);
    }
    :host([state='error']:focus-within) {
      outline-color: var(--il-alias-status-error, #B42318);
    }
    :host([state='success']) {
      border-color: var(--il-alias-status-success, #2E6A3A);
    }
    :host([disabled]) {
      pointer-events: none;
      opacity: var(--il-select-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
      cursor: not-allowed;
    }
    ::slotted(select) {
      width: 100%;
      background: transparent;
      border: none;
      outline: none;
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-type-ui-size, 1rem);
      color: var(--il-alias-text-main, #1C1A17);
      padding: var(--il-alias-input-padding, 8px);
      cursor: pointer;
      appearance: auto;
    }
    @media (prefers-reduced-motion: reduce) {
      :host { transition: none; }
    }
  `;

  @property({ type: String, reflect: true }) state: 'default' | 'error' | 'success' = 'default';
  @property({ type: Boolean, reflect: true }) disabled = false;

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap { 'il-select': DsSelect; }
}
