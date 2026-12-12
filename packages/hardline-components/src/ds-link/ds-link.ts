import { LitElement, html, css, type PropertyDeclarations } from 'lit';

export class DsLink extends LitElement {
  static styles = css`
    :host {
      display: inline;
    }
    ::slotted(a) {
      font-family: var(--hl-link-font, var(--hl-alias-font-ui, 'Inter', system-ui, sans-serif));
      color: var(--hl-link-color, var(--hl-alias-text-main, #1A1A1A));
      text-decoration: underline;
      text-decoration-thickness: 1px;
      text-underline-offset: 2px;
      outline-offset: 2px;
      outline: 2px solid transparent;
      border-radius: 0;
    }
    ::slotted(a:hover) {
      text-decoration-thickness: 2px;
    }
    ::slotted(a:focus-visible) {
      outline-color: var(--hl-alias-surface-border, #1A1A1A);
      text-decoration-thickness: 2px;
    }
    :host([tone='muted']) ::slotted(a) {
      color: var(--hl-alias-text-muted, #666666);
    }
    :host([tone='accent']) ::slotted(a) {
      color: #FF4F00;
    }
  `;

  static properties: PropertyDeclarations = {
    tone: { type: String, reflect: true },
  };

  declare tone: 'default' | 'muted' | 'accent';

  constructor() {
    super();
    this.tone = 'default';
  }

  render() {
    return html`<slot></slot>`;
  }
}

if (!customElements.get('hl-link')) {
  customElements.define('hl-link', DsLink);
}

declare global {
  interface HTMLElementTagNameMap { 'hl-link': DsLink; }
}
