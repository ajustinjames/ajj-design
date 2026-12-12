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
      border: var(--il-alias-border-hairline, 1px) solid var(--il-segmented-border, var(--il-alias-rule-color-strong, #7D7567));
      background: var(--il-segmented-bg, var(--il-alias-surface-bg, #FBF8F2));
      border-radius: 0;
      box-shadow: none;
      --_il-seg-pad: 8px 14px;
      --_il-seg-font: var(--il-alias-font-size-btn, 1rem);
    }

    :host([size='sm']) {
      --_il-seg-pad: 5px 10px;
      --_il-seg-font: var(--il-alias-font-size-btn-sm, 0.875rem);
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
      opacity: var(--il-segmented-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
      cursor: not-allowed;
    }

    ::slotted(:not(:first-child)) {
      border-inline-start: var(--il-alias-border-hairline, 1px) solid var(--il-alias-rule-color, #CBC2B1);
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
      console.warn('<il-segmented-control>: `disabled` set on shell but slotted radios are not disabled. Wrap in <fieldset disabled> or disable each radio.');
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

if (!customElements.get('il-segmented-control')) {
  customElements.define('il-segmented-control', DsSegmentedControl);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-segmented-control': DsSegmentedControl;
  }
}
