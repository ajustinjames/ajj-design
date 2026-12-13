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
      gap: 2px;
      padding: 3px;
      border: 1px solid var(--gl-segmented-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
      border-radius: var(--gl-segmented-radius, var(--gl-alias-radius-full, 999px));
      background: var(--gl-segmented-bg, var(--gl-alias-surface-bg, rgba(255, 255, 255, 0.55)));
      -webkit-backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
      backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
      box-shadow: var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
      --_gl-seg-pad: 7px 14px;
      --_gl-seg-font: var(--gl-alias-font-size-btn, 14px);
    }

    :host([size='sm']) {
      --_gl-seg-pad: 4px 10px;
      --_gl-seg-font: var(--gl-alias-font-size-btn-sm, 12px);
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
      opacity: var(--gl-segmented-disabled-opacity, var(--gl-alias-action-disabled-opacity, 0.4));
      cursor: not-allowed;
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
      console.warn('<gl-segmented-control>: `disabled` set on shell but slotted radios are not disabled. Wrap in <fieldset disabled> or disable each radio.');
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

if (!customElements.get('gl-segmented-control')) {
  customElements.define('gl-segmented-control', DsSegmentedControl);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-segmented-control': DsSegmentedControl;
  }
}
