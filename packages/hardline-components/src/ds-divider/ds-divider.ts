import { LitElement, html, css, type PropertyDeclarations } from 'lit';

export class DsDivider extends LitElement {
  static styles = css`
    :host {
      display: block;
      border: none;
    }
    :host([orientation='horizontal']) {
      width: 100%;
      height: 1px;
      background: var(--hl-divider-color, var(--hl-alias-surface-border, #1A1A1A));
    }
    :host([orientation='vertical']) {
      width: 1px;
      height: 100%;
      background: var(--hl-divider-color, var(--hl-alias-surface-border, #1A1A1A));
      align-self: stretch;
    }
    :host([tone='muted']) {
      --hl-divider-color: var(--hl-alias-text-muted, #666666);
    }
  `;

  static properties: PropertyDeclarations = {
    orientation: { type: String, reflect: true },
    tone: { type: String, reflect: true },
  };

  declare orientation: 'horizontal' | 'vertical';
  declare tone: 'default' | 'muted';

  constructor() {
    super();
    this.orientation = 'horizontal';
    this.tone = 'default';
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'separator');
    }
  }

  render() {
    return html``;
  }
}

if (!customElements.get('hl-divider')) {
  customElements.define('hl-divider', DsDivider);
}

declare global {
  interface HTMLElementTagNameMap { 'hl-divider': DsDivider; }
}
