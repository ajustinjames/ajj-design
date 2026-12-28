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
      font-family: var(--gl-kbd-font, var(--gl-alias-font-technical, 'SF Mono', ui-monospace, 'JetBrains Mono', monospace));
      font-size: var(--gl-kbd-font-size, 12px);
      font-weight: var(--gl-alias-font-weight-medium, 510);
      line-height: 1.2;
      min-inline-size: 1.75em;
      padding: 2px 7px;
      background: var(--gl-kbd-bg, var(--gl-alias-surface-bg-strong, rgba(255, 255, 255, 0.72)));
      color: var(--gl-kbd-color, var(--gl-alias-text-main, #1D1D1F));
      border: 1px solid var(--gl-kbd-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
      border-radius: var(--gl-kbd-radius, var(--gl-alias-radius-xs, 6px));
      -webkit-backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
      backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
      box-shadow:
        var(--gl-kbd-shadow, var(--gl-alias-shadow-0, 0 2px 8px rgba(0, 0, 0, 0.08))),
        var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
    }

    :host([hidden]) {
      display: none !important;
    }

    :host([size='sm']) {
      font-size: var(--gl-kbd-font-size, 10px);
      min-inline-size: 1.5em;
      padding: 1px 5px;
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

if (!customElements.get('gl-kbd')) {
  customElements.define('gl-kbd', DsKbd);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-kbd': DsKbd;
  }
}
