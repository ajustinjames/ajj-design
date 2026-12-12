import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions, choiceControl } from '../foundations/shared-styles.js';
import { SlottedInputController } from '../foundations/slotted-input-controller.js';

export class DsCheckbox extends LitElement {
  static styles = [
    reducedMotionTransitions,
    choiceControl,
    css`
    :host([disabled]) {
      opacity: var(--il-checkbox-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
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

  #input = new SlottedInputController(this, {
    selector: 'input[type="checkbox"]',
    scope: 'host',
    sync: input => {
      this.checked = input.checked;
      this.indeterminate = input.indeterminate;
    },
  });

  render() {
    return html`
      <div class="indicator"></div>
      <slot @slotchange=${this.#input.sync}></slot>
    `;
  }
}

if (!customElements.get('il-checkbox')) {
  customElements.define('il-checkbox', DsCheckbox);
}

declare global {
  interface HTMLElementTagNameMap { 'il-checkbox': DsCheckbox; }
}
