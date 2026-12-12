import { LitElement, html, css, type PropertyDeclarations } from 'lit';

export class DsDivider extends LitElement {
  static styles = css`
    :host {
      display: block;
      box-sizing: border-box;
      border: none;
      --il-divider-rule: var(--il-divider-width, var(--il-alias-border-hairline, 1px))
        var(--il-divider-style, var(--il-alias-border-style, solid))
        var(--il-divider-color, var(--il-alias-rule-color-ink, #1C1A17));
    }
    :host([orientation='horizontal']) {
      width: 100%;
      height: var(--il-divider-width, var(--il-alias-border-hairline, 1px));
      border-top: var(--il-divider-rule);
    }
    :host([orientation='vertical']) {
      width: var(--il-divider-width, var(--il-alias-border-hairline, 1px));
      height: 100%;
      border-left: var(--il-divider-rule);
      align-self: stretch;
    }
    :host([tone='muted']) {
      --il-divider-color: var(--il-alias-rule-color, #CBC2B1);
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

if (!customElements.get('il-divider')) {
  customElements.define('il-divider', DsDivider);
}

declare global {
  interface HTMLElementTagNameMap { 'il-divider': DsDivider; }
}
