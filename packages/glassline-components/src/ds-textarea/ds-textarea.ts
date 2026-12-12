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
        font-family: var(--gl-textarea-font, var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif));
        border: 1px solid var(--gl-textarea-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        border-radius: var(--gl-textarea-radius, var(--gl-alias-radius-sm, 10px));
        background: var(--gl-textarea-bg, var(--gl-alias-surface-bg, rgba(255, 255, 255, 0.55)));
        -webkit-backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
        backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
        box-shadow: var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
        overflow: hidden;
        --_gl-textarea-resize: vertical;
        transition:
          background-color var(--gl-alias-transition-smooth, 250ms cubic-bezier(0.32, 0.72, 0, 1)),
          border-color     var(--gl-alias-transition-smooth, 250ms cubic-bezier(0.32, 0.72, 0, 1)),
          box-shadow       var(--gl-alias-transition-smooth, 250ms cubic-bezier(0.32, 0.72, 0, 1));
      }

      :host([resize='none'])     { --_gl-textarea-resize: none; }
      :host([resize='vertical']) { --_gl-textarea-resize: vertical; }
      :host([resize='both']) {
        --_gl-textarea-resize: both;
        display: inline-flex;
        max-inline-size: 100%;
      }

      :host(:focus-within) {
        border-color: var(--gl-global-color-accent, #0A84FF);
        background: var(--gl-alias-surface-bg-strong, rgba(255, 255, 255, 0.72));
        box-shadow:
          var(--gl-textarea-shadow-focus, var(--gl-alias-shadow-accent, 0 0 0 4px rgba(10, 132, 255, 0.35))),
          var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
      }

      :host([state='error']) {
        border-color: var(--gl-textarea-border-error, var(--gl-alias-status-error, #D70015));
      }
      :host([state='error']:focus-within) {
        border-color: var(--gl-textarea-border-error, var(--gl-alias-status-error, #D70015));
        box-shadow:
          var(--gl-textarea-shadow-error, var(--gl-alias-shadow-error, 0 0 0 4px rgba(255, 69, 58, 0.30))),
          var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
      }
      :host([state='success']) {
        border-color: var(--gl-textarea-border-success, var(--gl-alias-status-success, #248A3D));
      }

      :host([disabled]) {
        pointer-events: none;
        opacity: var(--gl-textarea-disabled-opacity, var(--gl-alias-action-disabled-opacity, 0.4));
        cursor: not-allowed;
      }

      .root {
        display: contents;
      }

      ::slotted([slot='label']) {
        display: flex;
        align-items: center;
        font-family: var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif);
        font-size: var(--gl-alias-font-size-label, 11px);
        font-weight: var(--gl-alias-font-weight-bold, 600);
        letter-spacing: var(--gl-alias-tracking-wide, 0.02em);
        text-transform: uppercase;
        color: var(--gl-alias-text-muted, rgba(60, 60, 67, 0.6));
        padding: 8px 14px 6px;
        border-bottom: 1px solid var(--gl-textarea-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        background: var(--gl-alias-surface-bg-alt, rgba(255, 255, 255, 0.40));
      }

      ::slotted(textarea) {
        display: block;
        box-sizing: border-box;
        inline-size: 100%;
        max-inline-size: 100%;
        min-block-size: var(--gl-textarea-min-height, 88px);
        background: transparent;
        border: none;
        outline: none;
        font-family: var(--gl-textarea-font, var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif));
        font-size: var(--gl-textarea-font-size, 14px);
        line-height: 1.5;
        letter-spacing: -0.01em;
        color: var(--gl-textarea-text, var(--gl-alias-text-main, #1D1D1F));
        padding: var(--gl-textarea-padding, 10px 14px);
        resize: var(--_gl-textarea-resize) !important;
      }

      ::slotted(textarea)::placeholder {
        color: var(--gl-alias-text-muted, rgba(60, 60, 67, 0.6));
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
      const isDsLabel = label.tagName.toLowerCase() === 'gl-label';
      if ((isNativeLabel || isDsLabel) && !label.getAttribute('for')) {
        label.setAttribute('for', this.labelFor);
      }
    }

    if (globalThis.__DEV__ !== false) {
      const defaultChildren = [...this.children].filter((el) => !el.hasAttribute('slot'));
      if (defaultChildren.length > 0 && !textarea) {
        console.warn('<gl-textarea>: default slot should contain a native <textarea>.');
      }
      if (this.disabled && textarea && !textarea.matches(':disabled')) {
        console.warn('<gl-textarea>: `disabled` set on shell but slotted <textarea> missing `disabled`. Keep them in sync.');
      }
      const labelForAttr = label?.getAttribute('for');
      const associated =
        (Boolean(labelForAttr) && Boolean(textarea?.id) && labelForAttr === textarea?.id) ||
        Boolean(textarea?.getAttribute('aria-labelledby')) ||
        Boolean(textarea?.getAttribute('aria-label'));
      if (label && textarea && !associated) {
        console.warn(
          '<gl-textarea>: label/textarea not associated. Set `label-for="<textarea-id>"`, or provide `aria-labelledby`/`aria-label`.',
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

if (!customElements.get('gl-textarea')) {
  customElements.define('gl-textarea', DsTextarea);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-textarea': DsTextarea;
  }
}
