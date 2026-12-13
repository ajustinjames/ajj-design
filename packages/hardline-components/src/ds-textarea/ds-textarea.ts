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
        font-family: var(--hl-textarea-font, var(--hl-alias-font-ui, 'Inter', system-ui, sans-serif));
        border: 1px solid var(--hl-textarea-border, var(--hl-alias-surface-border, #1A1A1A));
        background: var(--hl-textarea-bg, var(--hl-alias-surface-bg-alt, #F0F0EC));
        box-shadow: none;
        --_hl-textarea-resize: vertical;
        transition:
          background-color var(--hl-alias-transition-smooth, 200ms ease),
          border-color     var(--hl-alias-transition-smooth, 200ms ease),
          box-shadow       var(--hl-alias-transition-smooth, 200ms ease);
      }

      :host([resize='none'])     { --_hl-textarea-resize: none; }
      :host([resize='vertical']) { --_hl-textarea-resize: vertical; }
      :host([resize='both']) {
        --_hl-textarea-resize: both;
        display: inline-flex;
        max-inline-size: 100%;
      }

      :host(:focus-within) {
        border-color: var(--hl-global-color-accent, #FF4F00);
        box-shadow: var(--hl-textarea-shadow-focus, var(--hl-alias-shadow-accent, 2px 2px 0px #FF4F00));
        background: var(--hl-alias-surface-bg, #FFFFFF);
      }

      :host([state='error']) {
        border-color: var(--hl-textarea-border-error, var(--hl-alias-status-error, #CC0000));
      }
      :host([state='error']:focus-within) {
        border-color: var(--hl-textarea-border-error, var(--hl-alias-status-error, #CC0000));
        box-shadow: var(--hl-textarea-shadow-error, var(--hl-alias-shadow-error, 2px 2px 0px #CC0000));
      }
      :host([state='success']) {
        border-color: var(--hl-textarea-border-success, var(--hl-alias-status-success, #1A6B1A));
      }

      :host([disabled]) {
        pointer-events: none;
        opacity: var(--hl-textarea-disabled-opacity, var(--hl-alias-action-disabled-opacity, 0.4));
        cursor: not-allowed;
      }

      .root {
        display: contents;
      }

      ::slotted([slot='label']) {
        display: flex;
        align-items: center;
        font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
        font-size: var(--hl-alias-font-size-label, 11px);
        letter-spacing: var(--hl-alias-tracking-wide, 0.05em);
        text-transform: uppercase;
        color: var(--hl-alias-text-muted, #666666);
        padding: var(--hl-alias-space-1, 4px) var(--hl-alias-space-2, 8px);
        border-bottom: 1px solid var(--hl-textarea-border, var(--hl-alias-surface-border, #1A1A1A));
        background: var(--hl-alias-surface-bg-alt, #F0F0EC);
      }

      ::slotted(textarea) {
        display: block;
        box-sizing: border-box;
        inline-size: 100%;
        max-inline-size: 100%;
        min-block-size: var(--hl-textarea-min-height, 84px);
        background: transparent;
        border: none;
        outline: none;
        border-radius: 0;
        font-family: var(--hl-textarea-font, var(--hl-alias-font-ui, 'Inter', system-ui, sans-serif));
        font-size: var(--hl-textarea-font-size, 14px);
        line-height: 1.5;
        color: var(--hl-textarea-text, var(--hl-alias-text-main, #1A1A1A));
        padding: var(--hl-textarea-padding, var(--hl-alias-input-padding, 8px));
        resize: var(--_hl-textarea-resize) !important;
      }

      ::slotted(textarea)::placeholder {
        color: var(--hl-alias-text-muted, #666666);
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
      const isDsLabel = label.tagName.toLowerCase() === 'hl-label';
      if ((isNativeLabel || isDsLabel) && !label.getAttribute('for')) {
        label.setAttribute('for', this.labelFor);
      }
    }

    if (globalThis.__DEV__ !== false) {
      const defaultChildren = [...this.children].filter((el) => !el.hasAttribute('slot'));
      if (defaultChildren.length > 0 && !textarea) {
        console.warn('<hl-textarea>: default slot should contain a native <textarea>.');
      }
      if (this.disabled && textarea && !textarea.matches(':disabled')) {
        console.warn('<hl-textarea>: `disabled` set on shell but slotted <textarea> missing `disabled`. Keep them in sync.');
      }
      const labelForAttr = label?.getAttribute('for');
      const associated =
        (Boolean(labelForAttr) && Boolean(textarea?.id) && labelForAttr === textarea?.id) ||
        Boolean(textarea?.getAttribute('aria-labelledby')) ||
        Boolean(textarea?.getAttribute('aria-label'));
      if (label && textarea && !associated) {
        console.warn(
          '<hl-textarea>: label/textarea not associated. Set `label-for="<textarea-id>"`, or provide `aria-labelledby`/`aria-label`.',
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

if (!customElements.get('hl-textarea')) {
  customElements.define('hl-textarea', DsTextarea);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-textarea': DsTextarea;
  }
}
