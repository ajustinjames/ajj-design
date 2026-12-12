import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { choiceControl } from '../foundations/shared-styles.js';
import { SlottedInputController } from '../foundations/slotted-input-controller.js';

export class DsRadio extends LitElement {
  static styles = [
    choiceControl,
    css`
    :host([disabled]) {
      opacity: var(--il-radio-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
    }
    /* Radios are the one round control: the circle is the glyph that tells a
       single choice apart from a checkbox. */
    .indicator {
      width: 16px;
      height: 16px;
      border: var(--il-alias-border-hairline, 1px) solid var(--il-radio-border, var(--il-alias-rule-color-ink, #1C1A17));
      background: var(--il-alias-input-bg, #FBF8F2);
      border-radius: var(--il-radio-radius, var(--il-alias-radius-round, 50%));
      flex-shrink: 0;
      position: relative;
      pointer-events: none;
      box-shadow: none;
    }
    :host([checked]) .indicator::after {
      content: '';
      position: absolute;
      inset: 3px;
      border-radius: inherit;
      background: var(--il-radio-dot, var(--il-alias-action-bg-primary, #1C1A17));
    }
    :host(:focus-within) .indicator {
      outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
      outline-offset: var(--il-alias-focus-offset, 2px);
    }
    ::slotted(input[type='radio']) {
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

  #input = new SlottedInputController(this, {
    selector: 'input[type="radio"]',
    scope: 'root',
    sync: input => { this.checked = input.checked; },
  });

  render() {
    return html`
      <div class="indicator"></div>
      <slot @slotchange=${this.#input.sync}></slot>
    `;
  }
}

if (!customElements.get('il-radio')) {
  customElements.define('il-radio', DsRadio);
}

declare global {
  interface HTMLElementTagNameMap { 'il-radio': DsRadio; }
}
