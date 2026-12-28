import { LitElement, html, css, nothing, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';
import { handleRovingFocusKeydown } from '../foundations/roving-focus.js';

export class DsTabs extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        display: block;
        font-family: var(--il-tabs-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
        color: var(--il-alias-text-main, #1C1A17);
        border-radius: 0;
        box-shadow: none;
        --_il-tab-px: 14px;
        --_il-tab-py: 8px;
        --_il-tab-font-size: var(--il-alias-type-overline-size, 1rem);
      }

      :host([size='sm']) {
        --_il-tab-px: 10px;
        --_il-tab-py: 5px;
        --_il-tab-font-size: var(--il-alias-font-size-btn-sm, 0.875rem);
      }

      .tablist {
        display: flex;
        align-items: stretch;
        gap: var(--il-alias-space-1, 4px);
        border-bottom: var(--il-alias-border-hairline, 1px) solid var(--il-tabs-border, var(--il-alias-rule-color, #CBC2B1));
        overflow-x: auto;
      }

      :host([variant='enclosed']) .tablist {
        gap: 0;
        border-bottom: var(--il-alias-border-hairline, 1px) solid var(--il-tabs-border, var(--il-alias-rule-color-strong, #7D7567));
      }

      ::slotted([role='tab']) {
        appearance: none;
        background: transparent;
        border: 0;
        border-block-end: var(--il-alias-border-rule, 2px) solid transparent;
        border-radius: 0;
        box-shadow: none;
        margin: 0;
        margin-block-end: -1px;
        padding: var(--_il-tab-py) var(--_il-tab-px);
        font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
        font-size: var(--_il-tab-font-size);
        font-weight: var(--il-alias-type-overline-weight, 600);
        font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
        letter-spacing: var(--il-alias-tracking-wide, 0.06em);
        color: var(--il-tabs-color, var(--il-alias-text-muted, #5E574C));
        cursor: pointer;
        white-space: nowrap;
        transition:
          color        var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
          border-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
      }

      ::slotted([role='tab']:hover:not(:disabled):not([aria-disabled='true'])) {
        color: var(--il-alias-text-accent, #8C1C2B);
      }

      ::slotted([role='tab'][aria-selected='true']) {
        color: var(--il-tabs-active-color, var(--il-alias-text-main, #1C1A17));
        border-block-end-color: var(--il-tabs-active-indicator, var(--il-alias-rule-color-ink, #1C1A17));
      }

      :host([variant='enclosed']) ::slotted([role='tab']) {
        border: var(--il-alias-border-hairline, 1px) solid transparent;
      }

      :host([variant='enclosed']) ::slotted([role='tab'][aria-selected='true']) {
        background: var(--il-alias-surface-bg, #FBF8F2);
        border-color: var(--il-tabs-border, var(--il-alias-rule-color-strong, #7D7567));
        border-block-end-color: var(--il-alias-surface-bg, #FBF8F2);
      }

      ::slotted([role='tab']:focus-visible) {
        outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
        outline-offset: -2px;
      }

      ::slotted([role='tab']:disabled),
      ::slotted([role='tab'][aria-disabled='true']) {
        opacity: var(--il-alias-action-disabled-opacity, 0.45);
        pointer-events: none;
        cursor: not-allowed;
      }

      .panels {
        padding-block-start: var(--il-tabs-panel-gap, 14px);
      }

      :host([variant='enclosed']) .panels {
        padding: var(--il-tabs-panel-padding, 16px);
        border: var(--il-alias-border-hairline, 1px) solid var(--il-tabs-border, var(--il-alias-rule-color-strong, #7D7567));
        border-top: 0;
        background: var(--il-alias-surface-bg, #FBF8F2);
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

if (!customElements.get('il-tabs')) {
  customElements.define('il-tabs', DsTabs);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-tabs': DsTabs;
  }
}
