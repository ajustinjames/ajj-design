import { LitElement, html, css, type PropertyDeclarations } from 'lit';

declare global {
  // eslint-disable-next-line no-var
  var __DEV__: boolean | undefined;
}

export class DsSegmentedControl extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
      align-items: stretch;
      border: 1px solid var(--hl-segmented-border, var(--hl-alias-surface-border, #1A1A1A));
      background: var(--hl-segmented-bg, var(--hl-alias-surface-bg-alt, #F0F0EC));
      border-radius: 0;
      --_hl-seg-pad: 8px 14px;
      --_hl-seg-font: var(--hl-alias-font-size-btn, 12px);
    }

    :host([size='sm']) {
      --_hl-seg-pad: 4px 10px;
      --_hl-seg-font: var(--hl-alias-font-size-btn-sm, 10px);
    }

    :host([full-width]) {
      display: flex;
      inline-size: 100%;
    }

    :host([full-width]) ::slotted(*) {
      flex: 1 1 0;
    }

    :host([disabled]) {
      pointer-events: none;
      opacity: var(--hl-segmented-disabled-opacity, var(--hl-alias-action-disabled-opacity, 0.4));
      cursor: not-allowed;
    }

    ::slotted(:not(:first-child)) {
      border-inline-start: 1px solid var(--hl-segmented-border, var(--hl-alias-surface-border, #1A1A1A));
    }
  `;

  static properties: PropertyDeclarations = {
    size: { type: String, reflect: true },
    fullWidth: { type: Boolean, reflect: true, attribute: 'full-width' },
    disabled: { type: Boolean, reflect: true },
  };

  declare size: 'sm' | 'md';
  declare fullWidth: boolean;
  declare disabled: boolean;

  constructor() {
    super();
    this.size = 'md';
    this.fullWidth = false;
    this.disabled = false;
  }

  #checkDisabled = (): void => {
    if (globalThis.__DEV__ === false || !this.disabled) return;
    const radios = this.querySelectorAll<HTMLInputElement>('input[type="radio"]');
    if ([...radios].some((r) => !r.matches(':disabled'))) {
      console.warn('<hl-segmented-control>: `disabled` set on shell but slotted radios are not disabled. Wrap in <fieldset disabled> or disable each radio.');
    }
  };

  connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role') && !this.closest('fieldset')) {
      this.setAttribute('role', 'radiogroup');
    }
    this.#checkDisabled();
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has('disabled')) {
      this.#checkDisabled();
    }
  }

  render() {
    return html`<slot @slotchange=${this.#checkDisabled}></slot>`;
  }
}

if (!customElements.get('hl-segmented-control')) {
  customElements.define('hl-segmented-control', DsSegmentedControl);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-segmented-control': DsSegmentedControl;
  }
}
