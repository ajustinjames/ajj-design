import { LitElement, html, css, type PropertyDeclarations } from 'lit';

export class DsKbd extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      vertical-align: baseline;
      white-space: nowrap;
      box-sizing: border-box;
      font-family: var(--il-kbd-font, var(--il-alias-font-mono, 'Source Code Pro', ui-monospace, monospace));
      font-size: var(--il-kbd-font-size, 0.8125rem);
      font-weight: var(--il-alias-font-weight-medium, 500);
      line-height: 1.25;
      min-inline-size: 1.75em;
      padding: 1px 6px;
      background: var(--il-kbd-bg, var(--il-alias-code-bg, #EFE8DA));
      color: var(--il-kbd-color, var(--il-alias-code-color, #1C1A17));
      border: var(--il-alias-border-hairline, 1px) solid var(--il-kbd-border, var(--il-alias-rule-color-strong, #7D7567));
      border-radius: var(--il-kbd-radius, var(--il-alias-radius-default, 0px));
      box-shadow: none;
    }

    :host([hidden]) {
      display: none !important;
    }

    :host([size='sm']) {
      font-size: var(--il-kbd-font-size, 0.75rem);
      min-inline-size: 1.5em;
      padding: 1px 4px;
    }

    ::slotted(kbd) {
      font: inherit;
      color: inherit;
      background: none;
      border: 0;
      padding: 0;
      margin: 0;
    }
  `;

  static properties: PropertyDeclarations = {
    size: { type: String, reflect: true },
  };

  declare size: 'sm' | 'md';

  constructor() {
    super();
    this.size = 'md';
  }

  render() {
    return html`<slot></slot>`;
  }
}

if (!customElements.get('il-kbd')) {
  customElements.define('il-kbd', DsKbd);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-kbd': DsKbd;
  }
}
