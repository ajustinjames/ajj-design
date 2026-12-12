import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions, choiceControl } from '../foundations/shared-styles.js';

export class DsToggle extends LitElement {
  static styles = [
    reducedMotionTransitions,
    choiceControl,
    css`
    :host([disabled]) {
      opacity: 0.4;
    }
    .track {
      width: 36px;
      height: 20px;
      border: 1px solid var(--gl-toggle-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
      background: var(--gl-toggle-bg, var(--gl-alias-surface-bg-alt, rgba(255, 255, 255, 0.40)));
      border-radius: var(--gl-toggle-radius, var(--gl-alias-radius-full, 999px));
      -webkit-backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
      backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
      box-shadow: var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
      position: relative;
      flex-shrink: 0;
      pointer-events: none;
      transition:
        background-color var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
        border-color     var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
        box-shadow       var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1));
    }
    :host([checked]) .track {
      background: var(--gl-alias-action-bg-primary, #0A84FF);
      border-color: var(--gl-alias-action-bg-primary, #0A84FF);
    }
    :host(:focus-within) .track {
      border-color: var(--gl-global-color-accent, #0A84FF);
      box-shadow:
        var(--gl-alias-shadow-accent, 0 0 0 4px rgba(10, 132, 255, 0.35)),
        var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
    }
    .thumb {
      position: absolute;
      top: 2px;
      left: 2px;
      width: 14px;
      height: 14px;
      background: #FFFFFF;
      border-radius: var(--gl-alias-radius-full, 999px);
      box-shadow: var(--gl-alias-shadow-0, 0 2px 8px rgba(0, 0, 0, 0.08));
      transition: transform var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1));
    }
    :host([checked]) .thumb {
      transform: translateX(16px);
    }

    @media (prefers-reduced-motion: reduce) {
      .thumb { transition: none; }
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

if (!customElements.get('gl-toggle')) {
  customElements.define('gl-toggle', DsToggle);
}

declare global {
  interface HTMLElementTagNameMap { 'gl-toggle': DsToggle; }
}
