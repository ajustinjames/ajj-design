import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions, choiceControl } from '../foundations/shared-styles.js';
import { SlottedInputController } from '../foundations/slotted-input-controller.js';

export class DsToggle extends LitElement {
  static styles = [
    reducedMotionTransitions,
    choiceControl,
    css`
    :host([disabled]) {
      opacity: var(--il-toggle-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
    }
    .track {
      width: 36px;
      height: 20px;
      border: var(--il-alias-border-hairline, 1px) solid var(--il-toggle-border, var(--il-alias-rule-color-ink, #1C1A17));
      background: var(--il-alias-input-bg, #FBF8F2);
      border-radius: 0;
      position: relative;
      flex-shrink: 0;
      pointer-events: none;
      transition:
        background-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
        border-color     var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
    }
    :host([checked]) .track {
      background: var(--il-alias-action-bg-primary, #1C1A17);
      border-color: var(--il-alias-action-bg-primary, #1C1A17);
    }
    .thumb {
      position: absolute;
      top: 3px;
      left: 3px;
      width: 14px;
      height: 14px;
      background: var(--il-alias-rule-color-ink, #1C1A17);
      box-shadow: none;
      transition:
        transform        var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
        background-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
    }
    :host([checked]) .thumb {
      transform: translateX(16px);
      background: var(--il-alias-action-color-primary, #F7F3EA);
    }
    :host(:focus-within) .track {
      outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
      outline-offset: var(--il-alias-focus-offset, 2px);
    }
    ::slotted(input[type='checkbox']) {
      width: 36px;
      height: 20px;
    }
    ::slotted(label) {
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-type-ui-size, 1rem);
      color: var(--il-alias-text-main, #1C1A17);
      cursor: pointer;
    }
    @media (prefers-reduced-motion: reduce) {
      .track, .thumb { transition: none; }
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

  // The native checkbox's own `change` bubbles through the host, so the host
  // doesn't dispatch one of its own.
  #input = new SlottedInputController(this, {
    selector: 'input[type="checkbox"]',
    scope: 'host',
    sync: input => {
      this.checked = input.checked;
      if (!input.hasAttribute('role')) input.setAttribute('role', 'switch');
    },
  });

  render() {
    return html`
      <div class="track"><div class="thumb"></div></div>
      <slot @slotchange=${this.#input.sync}></slot>
    `;
  }
}

if (!customElements.get('il-toggle')) {
  customElements.define('il-toggle', DsToggle);
}

declare global {
  interface HTMLElementTagNameMap { 'il-toggle': DsToggle; }
}
