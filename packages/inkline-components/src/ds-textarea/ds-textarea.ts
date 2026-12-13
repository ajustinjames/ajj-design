import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

declare global {
  // eslint-disable-next-line no-var
  var __DEV__: boolean | undefined;
}

export class DsTextarea extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        display: flex;
        flex-direction: column;
        font-family: var(--il-textarea-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
        border: var(--il-alias-border-hairline, 1px) solid var(--il-textarea-border, var(--il-alias-input-border, #7D7567));
        border-radius: var(--il-textarea-radius, var(--il-alias-radius-default, 0px));
        background: var(--il-textarea-bg, var(--il-alias-input-bg, #FBF8F2));
        box-shadow: none;
        outline: var(--il-alias-border-hairline, 1px) solid transparent;
        outline-offset: 0;
        --_il-textarea-resize: vertical;
        transition:
          border-color  var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
          outline-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
      }

      :host([resize='none'])     { --_il-textarea-resize: none; }
      :host([resize='vertical']) { --_il-textarea-resize: vertical; }
      :host([resize='both']) {
        --_il-textarea-resize: both;
        display: inline-flex;
        max-inline-size: 100%;
      }

      :host(:focus-within) {
        border-color: var(--il-textarea-border-focus, var(--il-alias-focus-color, #8C1C2B));
        outline-color: var(--il-textarea-border-focus, var(--il-alias-focus-color, #8C1C2B));
      }

      :host([state='error']) {
        border-color: var(--il-textarea-border-error, var(--il-alias-status-error, #B42318));
      }
      :host([state='error']:focus-within) {
        border-color: var(--il-textarea-border-error, var(--il-alias-status-error, #B42318));
        outline-color: var(--il-textarea-border-error, var(--il-alias-status-error, #B42318));
      }
      :host([state='success']) {
        border-color: var(--il-textarea-border-success, var(--il-alias-status-success, #2E6A3A));
      }

      :host([disabled]) {
        pointer-events: none;
        opacity: var(--il-textarea-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
        cursor: not-allowed;
      }

      .root {
        display: contents;
      }

      ::slotted([slot='label']) {
        display: flex;
        align-items: center;
        margin: 0;
        font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
        font-size: var(--il-alias-font-size-label, 1rem);
        font-weight: var(--il-alias-type-overline-weight, 600);
        font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
        letter-spacing: var(--il-alias-tracking-wide, 0.06em);
        color: var(--il-alias-text-muted, #5E574C);
        padding: var(--il-alias-space-1, 4px) var(--il-alias-space-3, 12px);
        border-bottom: var(--il-alias-border-hairline, 1px) solid var(--il-alias-rule-color, #CBC2B1);
        background: var(--il-alias-surface-bg-alt, #EFE8DA);
      }

      ::slotted(textarea) {
        display: block;
        box-sizing: border-box;
        inline-size: 100%;
        max-inline-size: 100%;
        min-block-size: var(--il-textarea-min-height, 96px);
        background: transparent;
        border: none;
        outline: none;
        border-radius: 0;
        box-shadow: none;
        font-family: var(--il-textarea-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
        font-size: var(--il-textarea-font-size, var(--il-alias-type-body-size, 1.125rem));
        line-height: var(--il-alias-type-body-line-height, 1.6);
        font-variant-numeric: var(--il-alias-font-feature-figures-text, oldstyle-nums proportional-nums);
        color: var(--il-textarea-text, var(--il-alias-text-main, #1C1A17));
        padding: var(--il-textarea-padding, var(--il-alias-space-3, 12px));
        resize: var(--_il-textarea-resize) !important;
      }

      ::slotted(textarea)::placeholder {
        color: var(--il-alias-text-muted, #5E574C);
        font-style: italic;
      }
    `,
  ];

  static properties: PropertyDeclarations = {
    state: { type: String, reflect: true },
    resize: { type: String, reflect: true },
    labelFor: { type: String, reflect: true, attribute: 'label-for' },
    disabled: { type: Boolean, reflect: true },
  };

  declare state: 'default' | 'error' | 'success';
  declare resize: 'vertical' | 'none' | 'both';
  declare labelFor?: string;
  declare disabled: boolean;

  constructor() {
    super();
    this.state = 'default';
    this.resize = 'vertical';
    this.disabled = false;
  }

  #wire = (): void => {
    const textarea = this.querySelector<HTMLTextAreaElement>('textarea');
    const label = this.querySelector<HTMLElement>('[slot="label"]');

    if (this.labelFor && textarea && !textarea.id) {
      textarea.id = this.labelFor;
    }
    if (this.labelFor && label) {
      const isNativeLabel = label instanceof HTMLLabelElement;
      const isDsLabel = label.tagName.toLowerCase() === 'il-label';
      if ((isNativeLabel || isDsLabel) && !label.getAttribute('for')) {
        label.setAttribute('for', this.labelFor);
      }
    }

    if (globalThis.__DEV__ !== false) {
      const defaultChildren = [...this.children].filter((el) => !el.hasAttribute('slot'));
      if (defaultChildren.length > 0 && !textarea) {
        console.warn('<il-textarea>: default slot should contain a native <textarea>.');
      }
      if (this.disabled && textarea && !textarea.matches(':disabled')) {
        console.warn('<il-textarea>: `disabled` set on shell but slotted <textarea> missing `disabled`. Keep them in sync.');
      }
      const labelForAttr = label?.getAttribute('for');
      const associated =
        (Boolean(labelForAttr) && Boolean(textarea?.id) && labelForAttr === textarea?.id) ||
        Boolean(textarea?.getAttribute('aria-labelledby')) ||
        Boolean(textarea?.getAttribute('aria-label'));
      if (label && textarea && !associated) {
        console.warn(
          '<il-textarea>: label/textarea not associated. Set `label-for="<textarea-id>"`, or provide `aria-labelledby`/`aria-label`.',
        );
      }
    }
  };

  connectedCallback(): void {
    super.connectedCallback();
    this.#wire();
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has('labelFor') || changed.has('disabled')) {
      this.#wire();
    }
  }

  render() {
    return html`
      <div part="root" class="root">
        <slot name="label" @slotchange=${this.#wire}></slot>
        <slot @slotchange=${this.#wire}></slot>
      </div>
    `;
  }
}

if (!customElements.get('il-textarea')) {
  customElements.define('il-textarea', DsTextarea);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-textarea': DsTextarea;
  }
}
