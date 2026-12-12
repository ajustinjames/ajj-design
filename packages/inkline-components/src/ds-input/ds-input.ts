import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';


declare global {
  // eslint-disable-next-line no-var
  var __DEV__: boolean | undefined;
}

export class DsInput extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
    :host {
      display: flex;
      align-items: stretch;
      font-family: var(--il-input-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
      border: var(--il-alias-border-hairline, 1px) solid var(--il-input-border, var(--il-alias-input-border, #7D7567));
      border-radius: var(--il-input-radius, var(--il-alias-radius-default, 0px));
      background: var(--il-input-bg, var(--il-alias-input-bg, #FBF8F2));
      box-shadow: none;
      /* The focus ring is an outline that doubles the rule, never a shadow. */
      outline: var(--il-alias-border-hairline, 1px) solid transparent;
      outline-offset: 0;
      transition:
        border-color  var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
        outline-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
    }

    :host(:focus-within) {
      border-color: var(--il-input-border-focus, var(--il-alias-focus-color, #8C1C2B));
      outline-color: var(--il-input-border-focus, var(--il-alias-focus-color, #8C1C2B));
    }

    :host([state='error']) {
      border-color: var(--il-input-border-error, var(--il-alias-status-error, #B42318));
    }
    :host([state='error']:focus-within) {
      border-color: var(--il-input-border-error, var(--il-alias-status-error, #B42318));
      outline-color: var(--il-input-border-error, var(--il-alias-status-error, #B42318));
    }
    :host([state='success']) {
      border-color: var(--il-input-border-success, var(--il-alias-status-success, #2E6A3A));
    }

    :host([density='compact']) {
      --il-input-padding: 4px;
    }

    :host([disabled]) {
      pointer-events: none;
      opacity: var(--il-input-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
      cursor: not-allowed;
    }

    ::slotted([slot='label']) {
      display: flex;
      align-items: center;
      white-space: nowrap;
      margin: 0;
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-font-size-label, 1rem);
      font-weight: var(--il-alias-type-overline-weight, 600);
      font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
      letter-spacing: var(--il-alias-tracking-wide, 0.06em);
      color: var(--il-alias-text-muted, #5E574C);
      padding: 0 var(--il-alias-space-3, 12px);
      border-right: var(--il-alias-border-hairline, 1px) solid var(--il-alias-rule-color, #CBC2B1);
      background: var(--il-alias-surface-bg-alt, #EFE8DA);
      align-self: stretch;
    }

    ::slotted(input),
    ::slotted(textarea) {
      width: 100%;
      background: transparent;
      border: none;
      outline: none;
      font-family: var(--il-input-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
      font-size: var(--il-input-font-size, var(--il-alias-type-ui-size, 1rem));
      line-height: var(--il-alias-type-ui-line-height, 1.4);
      color: var(--il-input-text, var(--il-alias-text-main, #1C1A17));
      padding: var(--il-input-padding, var(--il-alias-input-padding, 8px));
    }

    :host([data-type='clinical']) ::slotted(input) {
      font-family: var(--il-alias-font-mono, 'Source Code Pro', ui-monospace, monospace);
      font-variant-numeric: var(--il-alias-font-feature-figures-data, lining-nums tabular-nums);
    }

    ::slotted([slot='unit']) {
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-type-caption-size, 0.875rem);
      font-style: italic;
      padding: 0 var(--il-alias-space-3, 12px);
      border-left: var(--il-alias-border-hairline, 1px) solid var(--il-alias-rule-color, #CBC2B1);
      color: var(--il-alias-text-muted, #5E574C);
      align-self: stretch;
      display: flex;
      align-items: center;
    }

    @media (prefers-reduced-motion: reduce) {
      :host { transition: none; }
    }
  `,
  ];

  static properties: PropertyDeclarations = {
    state: { type: String, reflect: true },
    density: { type: String, reflect: true },
    labelFor: { type: String, reflect: true, attribute: 'label-for' },
    dataType: { type: String, reflect: true, attribute: 'data-type' },
    disabled: { type: Boolean, reflect: true },
  };

  declare state: 'default' | 'error' | 'success';
  declare density: 'compact' | 'default';
  declare labelFor?: string;
  declare dataType?: 'clinical';
  declare disabled: boolean;

  constructor() {
    super();
    this.state = 'default';
    this.density = 'default';
    this.disabled = false;
  }

  connectedCallback(): void {
    super.connectedCallback();
    const input = this.querySelector<HTMLElement>(
      'input, textarea, select, [contenteditable=""], [contenteditable="true"]'
    );
    const label = this.querySelector<HTMLElement>('[slot="label"]');

    if (this.labelFor && input && !input.id) {
      input.id = this.labelFor;
    }
    if (this.labelFor && label) {
      const isNativeLabel = label instanceof HTMLLabelElement;
      const isDsLabel = label.tagName.toLowerCase() === 'il-label';
      if ((isNativeLabel || isDsLabel) && !label.getAttribute('for')) {
        label.setAttribute('for', this.labelFor);
      }
    }

    if (globalThis.__DEV__ !== false && this.disabled) {
      const native = this.querySelector<HTMLElement>('input, textarea, select');
      if (native && !native.hasAttribute('disabled')) {
        console.warn('<il-input>: `disabled` set on shell but slotted native missing `disabled`. Keep them in sync.');
      }
    }

    if (globalThis.__DEV__ !== false) {
      const associated =
        (label?.getAttribute('for') && input?.id) ||
        input?.getAttribute('aria-labelledby') ||
        input?.getAttribute('aria-label');
      if (label && input && !associated) {
        console.warn(
          '<il-input>: label/input not associated. Set `label-for="<input-id>"`, or provide `aria-labelledby`/`aria-label` on the input.'
        );
      }
    }
  }

  render() {
    return html`
      <div part="root" style="display:contents">
        <slot name="label"></slot>
        <slot></slot>
        <slot name="unit"></slot>
      </div>
    `;
  }
}

if (!customElements.get('il-input')) {
  customElements.define('il-input', DsInput);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-input': DsInput;
  }
}
