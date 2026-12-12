import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { choiceControl } from '../foundations/shared-styles.js';

export class DsCheckbox extends LitElement {
  static styles = [
    choiceControl,
    css`
    :host([disabled]) {
      opacity: var(--hl-checkbox-disabled-opacity, var(--hl-alias-action-disabled-opacity, 0.4));
    }
    .indicator {
      width: 16px;
      height: 16px;
      border: 1px solid var(--hl-checkbox-border, var(--hl-alias-surface-border, #1A1A1A));
      background: var(--hl-alias-surface-bg, #FFFFFF);
      border-radius: 0;
      flex-shrink: 0;
      position: relative;
      pointer-events: none;
    }
    :host([checked]) .indicator {
      background: var(--hl-alias-action-bg-primary, #FF4F00);
      border-color: var(--hl-alias-action-bg-primary, #FF4F00);
      box-shadow: var(--hl-alias-shadow-1, 2px 2px 0px #000000);
    }
    :host([checked]) .indicator::after {
      content: '';
      position: absolute;
      left: 4px;
      top: 1px;
      width: 5px;
      height: 9px;
      border: 2px solid #FFFFFF;
      border-top: none;
      border-left: none;
      transform: rotate(45deg);
    }
    :host([indeterminate]) .indicator::after {
      content: '';
      position: absolute;
      left: 3px;
      top: 6px;
      width: 8px;
      height: 2px;
      background: #FFFFFF;
    }
    :host(:focus-within) .indicator {
      outline: 2px solid var(--hl-global-color-accent, #FF4F00);
      outline-offset: 2px;
    }
    ::slotted(input[type='checkbox']) {
      width: 16px;
      height: 16px;
    }
    ::slotted(label) {
      font-family: var(--hl-alias-font-ui, 'Inter', system-ui, sans-serif);
      font-size: 14px;
      color: var(--hl-alias-text-main, #1A1A1A);
      cursor: pointer;
    }
  `,
  ];

  static properties: PropertyDeclarations = {
    checked: { type: Boolean, reflect: true },
    indeterminate: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  declare checked: boolean;
  declare indeterminate: boolean;
  declare disabled: boolean;

  constructor() {
    super();
    this.checked = false;
    this.indeterminate = false;
    this.disabled = false;
  }

  #input: HTMLInputElement | null = null;
  #onChange = (e: Event) => {
    const native = e.target as HTMLInputElement;
    this.checked = native.checked;
    this.indeterminate = native.indeterminate;
  };

  connectedCallback(): void {
    super.connectedCallback();
    this.#input = this.querySelector<HTMLInputElement>('input[type="checkbox"]');
    if (this.#input) {
      this.checked = this.#input.checked;
      this.indeterminate = this.#input.indeterminate;
      this.#input.addEventListener('change', this.#onChange);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#input?.removeEventListener('change', this.#onChange);
    this.#input = null;
  }

  render() {
    return html`
      <div class="indicator"></div>
      <slot></slot>
    `;
  }
}

if (!customElements.get('hl-checkbox')) {
  customElements.define('hl-checkbox', DsCheckbox);
}

declare global {
  interface HTMLElementTagNameMap { 'hl-checkbox': DsCheckbox; }
}
