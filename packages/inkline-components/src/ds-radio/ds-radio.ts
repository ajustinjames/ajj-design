import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('il-radio')
export class DsRadio extends LitElement {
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
      opacity: var(--il-radio-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
      cursor: not-allowed;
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
  `;

  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;

  #root: Node | null = null;

  // Radios in a group only fire `change` on the newly selected input, so the
  // host listens at its root and re-reads the native `checked` state on every
  // change. That also covers inputs added or replaced after connect.
  #sync = () => {
    const native = this.querySelector<HTMLInputElement>('input[type="radio"]');
    if (native) this.checked = native.checked;
  };

  connectedCallback(): void {
    super.connectedCallback();
    this.#root = this.getRootNode();
    this.#root.addEventListener('change', this.#sync);
    this.#sync();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#root?.removeEventListener('change', this.#sync);
    this.#root = null;
  }

  render() {
    return html`
      <div class="indicator"></div>
      <slot @slotchange=${this.#sync}></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap { 'il-radio': DsRadio; }
}
