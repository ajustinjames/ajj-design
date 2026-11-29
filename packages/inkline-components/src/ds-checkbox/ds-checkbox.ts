import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('il-checkbox')
export class DsCheckbox extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      position: relative;
      cursor: pointer;
    }
    :host([disabled]) {
      pointer-events: none;
      opacity: var(--il-checkbox-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
      cursor: not-allowed;
    }
    .indicator {
      width: 16px;
      height: 16px;
      border: var(--il-alias-border-hairline, 1px) solid var(--il-checkbox-border, var(--il-alias-rule-color-ink, #1C1A17));
      background: var(--il-alias-input-bg, #FBF8F2);
      border-radius: 0;
      flex-shrink: 0;
      position: relative;
      pointer-events: none;
      box-shadow: none;
      transition:
        background-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
        border-color     var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
    }
    :host([checked]) .indicator,
    :host([indeterminate]) .indicator {
      background: var(--il-checkbox-checked-bg, var(--il-alias-action-bg-primary, #1C1A17));
      border-color: var(--il-checkbox-checked-bg, var(--il-alias-action-bg-primary, #1C1A17));
    }
    :host([checked]) .indicator::after {
      content: '';
      position: absolute;
      left: 4px;
      top: 1px;
      width: 5px;
      height: 9px;
      border: 2px solid var(--il-alias-action-color-primary, #F7F3EA);
      border-top: none;
      border-left: none;
      transform: rotate(45deg);
    }
    :host([indeterminate]) .indicator::after {
      content: '';
      position: absolute;
      left: 3px;
      top: 7px;
      width: 10px;
      height: 2px;
      border: none;
      transform: none;
      background: var(--il-alias-action-color-primary, #F7F3EA);
    }
    :host(:focus-within) .indicator {
      outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
      outline-offset: var(--il-alias-focus-offset, 2px);
    }
    ::slotted(input[type='checkbox']) {
      opacity: 0;
      position: absolute;
      inset: 0;
      margin: 0;
      cursor: pointer;
      width: 16px;
      height: 16px;
    }
    ::slotted(label) {
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-type-ui-size, 1rem);
      line-height: var(--il-alias-type-ui-line-height, 1.4);
      color: var(--il-alias-text-main, #1C1A17);
      cursor: pointer;
    }
    @media (prefers-reduced-motion: reduce) {
      .indicator { transition: none; }
    }
  `;

  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) indeterminate = false;
  @property({ type: Boolean, reflect: true }) disabled = false;

  #onChange = (e: Event) => {
    const native = e.target as HTMLInputElement;
    this.checked = native.checked;
    this.indeterminate = native.indeterminate;
  };

  connectedCallback(): void {
    super.connectedCallback();
    const native = this.querySelector<HTMLInputElement>('input[type="checkbox"]');
    if (native) {
      this.checked = native.checked;
      this.indeterminate = native.indeterminate;
      native.addEventListener('change', this.#onChange);
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.querySelector<HTMLInputElement>('input[type="checkbox"]')?.removeEventListener('change', this.#onChange);
  }

  render() {
    return html`
      <div class="indicator"></div>
      <slot></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap { 'il-checkbox': DsCheckbox; }
}
