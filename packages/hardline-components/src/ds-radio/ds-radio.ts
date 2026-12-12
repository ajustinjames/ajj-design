import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { choiceControl } from '../foundations/shared-styles.js';

export class DsRadio extends LitElement {
  static styles = [
    choiceControl,
    css`
    :host([disabled]) {
      opacity: var(--hl-radio-disabled-opacity, var(--hl-alias-action-disabled-opacity, 0.4));
    }
    .indicator {
      width: 16px;
      height: 16px;
      border: 1px solid var(--hl-radio-border, var(--hl-alias-surface-border, #1A1A1A));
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
    :host(:focus-within) .indicator {
      outline: 2px solid var(--hl-global-color-accent, #FF4F00);
      outline-offset: 2px;
    }
    ::slotted(input[type='radio']) {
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
    disabled: { type: Boolean, reflect: true },
  };

  declare checked: boolean;
  declare disabled: boolean;

  constructor() {
    super();
    this.checked = false;
    this.disabled = false;
  }

  #input: HTMLInputElement | null = null;
  #onChange = (e: Event) => {
    this.checked = (e.target as HTMLInputElement).checked;
  };

  connectedCallback(): void {
    super.connectedCallback();
    this.#input = this.querySelector<HTMLInputElement>('input[type="radio"]');
    if (this.#input) {
      this.checked = this.#input.checked;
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

if (!customElements.get('hl-radio')) {
  customElements.define('hl-radio', DsRadio);
}

declare global {
  interface HTMLElementTagNameMap { 'hl-radio': DsRadio; }
}
