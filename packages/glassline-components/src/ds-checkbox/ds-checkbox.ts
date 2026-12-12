import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions, choiceControl } from '../foundations/shared-styles.js';

export class DsCheckbox extends LitElement {
  static styles = [
    reducedMotionTransitions,
    choiceControl,
    css`
    :host([disabled]) {
      opacity: 0.4;
    }
    .indicator {
      width: 16px;
      height: 16px;
      border: 1px solid var(--gl-checkbox-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
      background: var(--gl-checkbox-bg, var(--gl-alias-surface-bg-strong, rgba(255, 255, 255, 0.72)));
      border-radius: var(--gl-checkbox-radius, var(--gl-alias-radius-xs, 6px));
      -webkit-backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
      backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
      box-shadow: var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
      flex-shrink: 0;
      position: relative;
      pointer-events: none;
      transition:
        background-color var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
        border-color     var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
        box-shadow       var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1));
    }
    :host([checked]) .indicator,
    :host([indeterminate]) .indicator {
      background: var(--gl-alias-action-bg-primary, #0A84FF);
      border-color: var(--gl-alias-action-bg-primary, #0A84FF);
      box-shadow:
        var(--gl-alias-shadow-0, 0 2px 8px rgba(0, 0, 0, 0.08)),
        var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
    }
    :host(:focus-within) .indicator {
      border-color: var(--gl-global-color-accent, #0A84FF);
      box-shadow:
        var(--gl-alias-shadow-accent, 0 0 0 4px rgba(10, 132, 255, 0.35)),
        var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
    }
    :host([checked]) .indicator::after {
      content: '';
      position: absolute;
      left: 4px;
      top: 1px;
      width: 5px;
      height: 9px;
      border: 2px solid #FFFFFF;
      border-top: none;
      border-left: none;
      transform: rotate(45deg);
    }
    :host([indeterminate]) .indicator::after {
      content: '';
      position: absolute;
      left: 3px;
      top: 6px;
      width: 8px;
      height: 2px;
      background: #FFFFFF;
    }
    ::slotted(input[type='checkbox']) {
      width: 16px;
      height: 16px;
    }
    ::slotted(label) {
      font-family: var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif);
      font-size: 14px;
      letter-spacing: -0.01em;
      color: var(--gl-alias-text-main, #1D1D1F);
      cursor: pointer;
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

  #input: HTMLInputElement | null = null;
  #onChange = (e: Event) => {
    const native = e.target as HTMLInputElement;
    this.checked = native.checked;
    this.indeterminate = native.indeterminate;
  };

  connectedCallback(): void {
    super.connectedCallback();
    this.#input = this.querySelector<HTMLInputElement>('input[type="checkbox"]');
    if (this.#input) {
      this.checked = this.#input.checked;
      this.indeterminate = this.#input.indeterminate;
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

if (!customElements.get('gl-checkbox')) {
  customElements.define('gl-checkbox', DsCheckbox);
}

declare global {
  interface HTMLElementTagNameMap { 'gl-checkbox': DsCheckbox; }
}
