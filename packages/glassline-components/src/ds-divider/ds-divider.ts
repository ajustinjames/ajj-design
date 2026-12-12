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
      background: var(--gl-divider-color, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
    }
    :host([orientation='vertical']) {
      width: 1px;
      height: 100%;
      background: var(--gl-divider-color, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
      align-self: stretch;
    }
    :host([tone='muted']) {
      --gl-divider-color: var(--gl-alias-text-muted, rgba(60, 60, 67, 0.6));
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

if (!customElements.get('gl-divider')) {
  customElements.define('gl-divider', DsDivider);
}

declare global {
  interface HTMLElementTagNameMap { 'gl-divider': DsDivider; }
}
