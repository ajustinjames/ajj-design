import { LitElement, html, css, nothing, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';
import { handleRovingFocusKeydown } from '../foundations/roving-focus.js';

export class DsTabs extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        display: block;
        font-family: var(--gl-tabs-font, var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif));
        color: var(--gl-alias-text-main, #1D1D1F);
        --_gl-tab-px: 14px;
        --_gl-tab-py: 8px;
        --_gl-tab-font-size: var(--gl-alias-font-size-btn, 14px);
      }

      :host([size='sm']) {
        --_gl-tab-px: 10px;
        --_gl-tab-py: 5px;
        --_gl-tab-font-size: var(--gl-alias-font-size-btn-sm, 12px);
      }

      .tablist {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 4px;
        border: 1px solid var(--gl-tabs-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        border-radius: var(--gl-tabs-radius, var(--gl-alias-radius-full, 999px));
        background: var(--gl-tabs-bg, var(--gl-alias-surface-bg, rgba(255, 255, 255, 0.55)));
        -webkit-backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
        backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
        box-shadow: var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
        max-inline-size: 100%;
        overflow-x: auto;
      }

      :host([variant='enclosed']) .tablist {
        display: flex;
        border-radius: var(--gl-alias-radius-md, 16px) var(--gl-alias-radius-md, 16px) 0 0;
        border-bottom: 0;
      }

      ::slotted([role='tab']) {
        appearance: none;
        background: transparent;
        border: 1px solid transparent;
        border-radius: var(--gl-alias-radius-full, 999px);
        margin: 0;
        padding: var(--_gl-tab-py) var(--_gl-tab-px);
        font-family: inherit;
        font-size: var(--_gl-tab-font-size);
        font-weight: var(--gl-alias-font-weight-medium, 510);
        letter-spacing: -0.01em;
        color: var(--gl-tabs-color, var(--gl-alias-text-muted, rgba(60, 60, 67, 0.6)));
        cursor: pointer;
        white-space: nowrap;
        transition:
          color            var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
          background-color var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
          border-color     var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
          box-shadow       var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1));
      }

      ::slotted([role='tab']:hover:not(:disabled):not([aria-disabled='true'])) {
        color: var(--gl-alias-text-main, #1D1D1F);
        background: var(--gl-alias-surface-bg-alt, rgba(255, 255, 255, 0.40));
      }

      ::slotted([role='tab'][aria-selected='true']) {
        color: var(--gl-tabs-active-color, var(--gl-alias-text-main, #1D1D1F));
        background: var(--gl-tabs-active-bg, var(--gl-alias-surface-bg-strong, rgba(255, 255, 255, 0.72)));
        border-color: var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35));
        box-shadow:
          var(--gl-alias-shadow-0, 0 2px 8px rgba(0, 0, 0, 0.08)),
          var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
      }

      ::slotted([role='tab']:focus-visible) {
        outline: none;
        border-color: var(--gl-global-color-accent, #0A84FF);
        box-shadow: var(--gl-alias-shadow-accent, 0 0 0 4px rgba(10, 132, 255, 0.35));
      }

      ::slotted([role='tab']:disabled),
      ::slotted([role='tab'][aria-disabled='true']) {
        opacity: var(--gl-alias-action-disabled-opacity, 0.4);
        pointer-events: none;
        cursor: not-allowed;
      }

      .panels {
        padding-block-start: var(--gl-tabs-panel-gap, 14px);
      }

      :host([variant='enclosed']) .panels {
        padding: var(--gl-tabs-panel-padding, 16px);
        border: 1px solid var(--gl-tabs-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        border-radius: 0 0 var(--gl-alias-radius-md, 16px) var(--gl-alias-radius-md, 16px);
        background: var(--gl-alias-surface-bg, rgba(255, 255, 255, 0.55));
        -webkit-backdrop-filter: var(--gl-alias-vibrancy-base, blur(20px) saturate(180%));
        backdrop-filter: var(--gl-alias-vibrancy-base, blur(20px) saturate(180%));
      }

      ::slotted([role='tabpanel']:not([hidden])) {
        display: block;
      }
    `,
  ];

  static properties: PropertyDeclarations = {
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    label: { type: String, reflect: true },
  };

  declare variant: 'line' | 'enclosed';
  declare size: 'sm' | 'md';
  declare label?: string;

  constructor() {
    super();
    this.variant = 'line';
    this.size = 'md';
  }

  #getTabs = (): HTMLElement[] => {
    const slot = this.shadowRoot?.querySelector<HTMLSlotElement>('slot[name="tab"]');
    if (!slot) return [];
    return slot
      .assignedElements({ flatten: true })
      .filter((el): el is HTMLElement => el instanceof HTMLElement && el.getAttribute('role') === 'tab');
  };

  #onKeydown = (e: KeyboardEvent): void => {
    handleRovingFocusKeydown(e, {
      orientation: 'horizontal',
      getItems: this.#getTabs,
      rtl: this.matches(':dir(rtl)'),
    });
  };

  render() {
    return html`
      <div role="tablist" part="tablist" class="tablist" aria-label=${this.label ?? nothing} @keydown=${this.#onKeydown}>
        <slot name="tab"></slot>
      </div>
      <div class="panels" part="panels">
        <slot></slot>
      </div>
    `;
  }
}

if (!customElements.get('gl-tabs')) {
  customElements.define('gl-tabs', DsTabs);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-tabs': DsTabs;
  }
}
