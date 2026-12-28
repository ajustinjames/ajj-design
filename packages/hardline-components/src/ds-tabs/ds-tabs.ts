import { LitElement, html, css, nothing, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';
import { handleRovingFocusKeydown } from '../foundations/roving-focus.js';

export class DsTabs extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        display: block;
        font-family: var(--hl-tabs-font, var(--hl-alias-font-ui, 'Inter', system-ui, sans-serif));
        color: var(--hl-alias-text-main, #1A1A1A);
        --_hl-tab-px: 14px;
        --_hl-tab-py: 8px;
        --_hl-tab-font-size: var(--hl-alias-font-size-btn, 12px);
      }

      :host([size='sm']) {
        --_hl-tab-px: 10px;
        --_hl-tab-py: 5px;
        --_hl-tab-font-size: var(--hl-alias-font-size-btn-sm, 10px);
      }

      .tablist {
        display: flex;
        align-items: stretch;
        gap: 0;
        border-bottom: 1px solid var(--hl-tabs-border, var(--hl-alias-surface-border, #1A1A1A));
        overflow-x: auto;
      }

      :host([variant='enclosed']) .tablist {
        background: var(--hl-alias-surface-bg-alt, #F0F0EC);
        border: 1px solid var(--hl-tabs-border, var(--hl-alias-surface-border, #1A1A1A));
      }

      ::slotted([role='tab']) {
        appearance: none;
        background: transparent;
        border: 0;
        border-radius: 0;
        margin: 0;
        padding: var(--_hl-tab-py) var(--_hl-tab-px);
        font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
        font-size: var(--_hl-tab-font-size);
        font-weight: var(--hl-alias-font-weight-bold, 600);
        letter-spacing: var(--hl-alias-tracking-wide, 0.05em);
        text-transform: uppercase;
        color: var(--hl-tabs-color, var(--hl-alias-text-muted, #666666));
        cursor: pointer;
        white-space: nowrap;
        transition:
          color            var(--hl-alias-transition-snappy, 100ms linear),
          background-color var(--hl-alias-transition-snappy, 100ms linear),
          box-shadow       var(--hl-alias-transition-snappy, 100ms linear);
      }

      ::slotted([role='tab']:hover:not(:disabled):not([aria-disabled='true'])) {
        color: var(--hl-alias-text-main, #1A1A1A);
      }

      ::slotted([role='tab'][aria-selected='true']) {
        color: var(--hl-tabs-active-color, var(--hl-alias-text-main, #1A1A1A));
        box-shadow: inset 0 -3px 0 var(--hl-tabs-active-indicator, var(--hl-global-color-accent, #FF4F00));
      }

      :host([variant='enclosed']) ::slotted([role='tab']:not(:first-child)) {
        border-inline-start: 1px solid var(--hl-tabs-border, var(--hl-alias-surface-border, #1A1A1A));
      }

      :host([variant='enclosed']) ::slotted([role='tab'][aria-selected='true']) {
        background: var(--hl-alias-surface-bg, #FFFFFF);
      }

      ::slotted([role='tab']:focus-visible) {
        outline: 2px solid var(--hl-global-color-accent, #FF4F00);
        outline-offset: -2px;
      }

      ::slotted([role='tab']:disabled),
      ::slotted([role='tab'][aria-disabled='true']) {
        opacity: var(--hl-alias-action-disabled-opacity, 0.4);
        pointer-events: none;
        cursor: not-allowed;
      }

      .panels {
        padding-block-start: var(--hl-tabs-panel-gap, 12px);
      }

      :host([variant='enclosed']) .panels {
        padding: var(--hl-tabs-panel-padding, 16px);
        border: 1px solid var(--hl-tabs-border, var(--hl-alias-surface-border, #1A1A1A));
        border-top: 0;
        background: var(--hl-alias-surface-bg, #FFFFFF);
      }

      /* Never set display on [role="tabpanel"] unconditionally or it overrides [hidden]. */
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

if (!customElements.get('hl-tabs')) {
  customElements.define('hl-tabs', DsTabs);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-tabs': DsTabs;
  }
}
