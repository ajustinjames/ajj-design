import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('il-toggle')
export class DsToggle extends LitElement {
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
      opacity: var(--il-toggle-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
      cursor: not-allowed;
    }
    .track {
      width: 36px;
      height: 20px;
      border: var(--il-alias-border-hairline, 1px) solid var(--il-toggle-border, var(--il-alias-rule-color-ink, #1C1A17));
      background: var(--il-alias-input-bg, #FBF8F2);
      border-radius: 0;
      position: relative;
      flex-shrink: 0;
      pointer-events: none;
      transition:
        background-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
        border-color     var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
    }
    :host([checked]) .track {
      background: var(--il-alias-action-bg-primary, #1C1A17);
      border-color: var(--il-alias-action-bg-primary, #1C1A17);
    }
    .thumb {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 14px;
      height: 14px;
      background: var(--il-alias-rule-color-ink, #1C1A17);
      box-shadow: none;
      transition:
        transform        var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
        background-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
    }
    :host([checked]) .thumb {
      transform: translateX(16px);
      background: var(--il-alias-action-color-primary, #F7F3EA);
    }
    :host(:focus-within) .track {
      outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
      outline-offset: var(--il-alias-focus-offset, 2px);
    }
    ::slotted(input[type='checkbox']) {
      opacity: 0;
      position: absolute;
      inset: 0;
      margin: 0;
      cursor: pointer;
      width: 36px;
      height: 20px;
    }
    ::slotted(label) {
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-type-ui-size, 1rem);
      color: var(--il-alias-text-main, #1C1A17);
      cursor: pointer;
    }
    @media (prefers-reduced-motion: reduce) {
      .track, .thumb { transition: none; }
    }
  `;

  @property({ type: Boolean, reflect: true }) checked = false;
  @property({ type: Boolean, reflect: true }) disabled = false;

  #onChange = (e: Event) => {
    this.checked = (e.target as HTMLInputElement).checked;
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  };

  connectedCallback(): void {
    super.connectedCallback();
    const native = this.querySelector<HTMLInputElement>('input[type="checkbox"]');
    if (native) {
      this.checked = native.checked;
      native.addEventListener('change', this.#onChange);
      if (!native.hasAttribute('role')) {
        native.setAttribute('role', 'switch');
      }
    }
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.querySelector<HTMLInputElement>('input[type="checkbox"]')?.removeEventListener('change', this.#onChange);
  }

  render() {
    return html`
      <div class="track"><div class="thumb"></div></div>
      <slot></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap { 'il-toggle': DsToggle; }
}
