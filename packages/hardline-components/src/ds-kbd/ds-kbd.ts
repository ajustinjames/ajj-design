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
      font-family: var(--hl-kbd-font, var(--hl-alias-font-technical, 'JetBrains Mono', monospace));
      font-size: var(--hl-kbd-font-size, 11px);
      font-weight: var(--hl-alias-font-weight-bold, 600);
      line-height: 1.2;
      min-inline-size: 1.75em;
      padding: 2px 6px;
      background: var(--hl-kbd-bg, var(--hl-alias-surface-bg, #FFFFFF));
      color: var(--hl-kbd-color, var(--hl-alias-text-main, #1A1A1A));
      border: 1px solid var(--hl-kbd-border, var(--hl-alias-surface-border, #1A1A1A));
      border-radius: var(--hl-kbd-radius, var(--hl-alias-radius-default, 0px));
      box-shadow: var(--hl-kbd-shadow, var(--hl-alias-shadow-0, 1px 1px 0px #000000));
    }

    :host([hidden]) {
      display: none !important;
    }

    :host([size='sm']) {
      font-size: var(--hl-kbd-font-size, 10px);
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

if (!customElements.get('hl-kbd')) {
  customElements.define('hl-kbd', DsKbd);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-kbd': DsKbd;
  }
}
