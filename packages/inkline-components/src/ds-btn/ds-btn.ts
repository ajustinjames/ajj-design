import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';


declare global {
  // eslint-disable-next-line no-var
  var __DEV__: boolean | undefined;
}

export class DsBtn extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
    :host {
      display: inline-block;
    }

    :host([variant='default']) {
      --il-btn-bg:                 var(--il-alias-action-bg, transparent);
      --il-btn-bg-hover:           var(--il-alias-action-bg-hover, #EFE8DA);
      --il-btn-color:              var(--il-alias-action-color, #1C1A17);
      --il-btn-color-hover:        var(--il-alias-action-color, #1C1A17);
      --il-btn-border-color:       var(--il-alias-action-border, #1C1A17);
      --il-btn-border-color-hover: var(--il-alias-action-border, #1C1A17);
    }
    :host([variant='primary']) {
      --il-btn-bg:                 var(--il-alias-action-bg-primary, #1C1A17);
      --il-btn-bg-hover:           var(--il-alias-action-bg-primary-hover, #8C1C2B);
      --il-btn-color:              var(--il-alias-action-color-primary, #F7F3EA);
      --il-btn-color-hover:        var(--il-alias-action-color-primary, #F7F3EA);
      --il-btn-border-color:       var(--il-alias-action-bg-primary, #1C1A17);
      --il-btn-border-color-hover: var(--il-alias-action-bg-primary-hover, #8C1C2B);
    }
    :host([variant='ghost']) {
      --il-btn-bg:                 transparent;
      --il-btn-bg-hover:           transparent;
      --il-btn-color:              var(--il-alias-action-color, #1C1A17);
      --il-btn-color-hover:        var(--il-alias-action-color, #1C1A17);
      --il-btn-border-color:       transparent;
      --il-btn-border-color-hover: transparent;
    }

    :host([size='md']) {
      --il-btn-padding-x: var(--il-alias-action-padding-x, 16px);
      --il-btn-padding-y: var(--il-alias-action-padding-y, 8px);
      --il-btn-font-size: var(--il-alias-font-size-btn, 1rem);
    }
    :host([size='sm']) {
      --il-btn-padding-x: var(--il-alias-action-padding-x-sm, 12px);
      --il-btn-padding-y: var(--il-alias-action-padding-y-sm, 4px);
      --il-btn-font-size: var(--il-alias-font-size-btn-sm, 0.875rem);
    }

    :host([disabled]) {
      pointer-events: none;
      opacity: var(--il-btn-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
      cursor: not-allowed;
    }
    :host([disabled]) ::slotted(*) {
      cursor: not-allowed;
    }

    ::slotted(*) {
      font-family: var(--il-btn-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
      font-size:   var(--il-btn-font-size, 1rem);
      font-weight: var(--il-btn-font-weight, var(--il-alias-font-weight-bold, 600));
      font-variant-caps: var(--il-btn-font-variant-caps, var(--il-alias-font-feature-small-caps, all-small-caps));
      letter-spacing: var(--il-btn-letter-spacing, var(--il-alias-tracking-wide, 0.06em));
      line-height: 1.2;
      border-radius: var(--il-btn-radius, var(--il-alias-radius-default, 0px));
      border: var(--il-alias-border-hairline, 1px) solid var(--il-btn-border-color, #1C1A17);
      background: var(--il-btn-bg, transparent);
      color: var(--il-btn-color, #1C1A17);
      padding: var(--il-btn-padding-y, 8px) var(--il-btn-padding-x, 16px);
      box-shadow: none;
      cursor: pointer;
      text-decoration: underline;
      text-decoration-thickness: 1px;
      text-underline-offset: 0.2em;
      text-decoration-color: transparent;
      display: inline-flex;
      align-items: center;
      gap: var(--il-alias-space-2, 8px);
      outline: var(--il-alias-focus-width, 2px) solid transparent;
      outline-offset: var(--il-alias-focus-offset, 2px);
      transition:
        background-color      var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
        color                 var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
        border-color          var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
        text-decoration-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
    }

    :host(:hover) ::slotted(*) {
      background: var(--il-btn-bg-hover, #EFE8DA);
      color: var(--il-btn-color-hover, #1C1A17);
      border-color: var(--il-btn-border-color-hover, #1C1A17);
    }

    /* Ghost buttons read as typeset text: the underline draws in on hover. */
    :host([variant='ghost']:hover) ::slotted(*),
    :host([variant='ghost']) ::slotted(*:focus-visible) {
      text-decoration-color: currentColor;
    }

    ::slotted(*:focus-visible) {
      outline-color: var(--il-alias-focus-color, #8C1C2B);
    }

    @media (prefers-reduced-motion: reduce) {
      ::slotted(*) { transition: none; }
    }
  `,
  ];

  static properties: PropertyDeclarations = {
    variant: { type: String, reflect: true },
    size: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  declare variant: 'default' | 'primary' | 'ghost';
  declare size: 'sm' | 'md';
  declare disabled: boolean;

  constructor() {
    super();
    this.variant = 'default';
    this.size = 'md';
    this.disabled = false;
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (globalThis.__DEV__ !== false && this.disabled) {
      const native = this.querySelector<HTMLElement>('button, input, a');
      if (native && !native.hasAttribute('disabled')) {
        console.warn('<il-btn>: `disabled` set on shell but slotted native missing `disabled`. Keep them in sync.');
      }
    }
  }

  render() {
    return html`
      <div part="root" style="display:contents">
        <slot name="prefix"></slot>
        <slot></slot>
        <slot name="suffix"></slot>
      </div>
    `;
  }
}

if (!customElements.get('il-btn')) {
  customElements.define('il-btn', DsBtn);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-btn': DsBtn;
  }
}
