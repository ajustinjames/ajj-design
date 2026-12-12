import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions, choiceControl } from '../foundations/shared-styles.js';

export class DsToggle extends LitElement {
  static styles = [
    reducedMotionTransitions,
    choiceControl,
    css`
    :host([disabled]) {
      opacity: var(--hl-toggle-disabled-opacity, var(--hl-alias-action-disabled-opacity, 0.4));
    }
    .track {
      width: 36px;
      height: 20px;
      border: 1px solid var(--hl-toggle-border, var(--hl-alias-surface-border, #1A1A1A));
      background: var(--hl-alias-surface-bg-alt, #F0F0EC);
      border-radius: 0;
      position: relative;
      flex-shrink: 0;
      pointer-events: none;
    }
    :host([checked]) .track {
      background: var(--hl-alias-action-bg-primary, #FF4F00);
      border-color: var(--hl-alias-action-bg-primary, #FF4F00);
    }
    .thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 14px;
      height: 14px;
      background: var(--hl-alias-surface-border, #1A1A1A);
      box-shadow: var(--hl-alias-shadow-1, 2px 2px 0px #000000);
      transition: transform 100ms linear;
    }
    :host([checked]) .thumb {
      transform: translateX(16px);
      background: #FFFFFF;
    }
    :host(:focus-within) .track {
      outline: 2px solid var(--hl-global-color-accent, #FF4F00);
      outline-offset: 2px;
    }
    ::slotted(input[type='checkbox']) {
      width: 36px;
      height: 20px;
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
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  };

  connectedCallback(): void {
    super.connectedCallback();
    this.#input = this.querySelector<HTMLInputElement>('input[type="checkbox"]');
    if (this.#input) {
      this.checked = this.#input.checked;
      this.#input.addEventListener('change', this.#onChange);
      if (!this.#input.hasAttribute('role')) {
        this.#input.setAttribute('role', 'switch');
      }
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#input?.removeEventListener('change', this.#onChange);
    this.#input = null;
  }

  render() {
    return html`
      <div class="track"><div class="thumb"></div></div>
      <slot></slot>
    `;
  }
}

if (!customElements.get('hl-toggle')) {
  customElements.define('hl-toggle', DsToggle);
}

declare global {
  interface HTMLElementTagNameMap { 'hl-toggle': DsToggle; }
}
