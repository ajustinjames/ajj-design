import { LitElement, html, css, type PropertyDeclarations } from 'lit';

export class DsCode extends LitElement {
  static styles = css`
    :host {
      display: block;
      background: var(--il-code-bg, var(--il-alias-code-bg, #EFE8DA));
      color: var(--il-code-color, var(--il-alias-code-color, #1C1A17));
      font-family: var(--il-code-font, var(--il-alias-font-mono, 'Source Code Pro', ui-monospace, monospace));
      font-size: var(--il-alias-font-size-code, 0.875rem);
      line-height: 1.55;
      padding: var(--il-alias-space-4, 16px);
      border-top: var(--il-alias-border-hairline, 1px) solid var(--il-alias-rule-color-ink, #1C1A17);
      border-bottom: var(--il-alias-border-hairline, 1px) solid var(--il-alias-rule-color-ink, #1C1A17);
      border-radius: 0;
      box-shadow: none;
      position: relative;
      overflow-x: auto;
    }
    :host([inline]) {
      display: inline;
      color: var(--il-alias-text-main, #1C1A17);
      font-size: 0.875em;
      line-height: inherit;
      padding: 0.05em 0.3em;
      border: none;
    }
    .language-label {
      position: absolute;
      top: var(--il-alias-space-2, 8px);
      right: var(--il-alias-space-3, 12px);
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-type-caption-size, 0.875rem);
      font-weight: var(--il-alias-font-weight-bold, 600);
      font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
      letter-spacing: var(--il-alias-tracking-wide, 0.06em);
      color: var(--il-alias-text-muted, #5E574C);
      pointer-events: none;
    }
  `;

  static properties: PropertyDeclarations = {
    inline: { type: Boolean, reflect: true },
    language: { type: String, reflect: true },
  };

  declare inline: boolean;
  declare language?: string;

  constructor() {
    super();
    this.inline = false;
  }

  render() {
    return html`
      ${!this.inline && this.language ? html`<span class="language-label">${this.language}</span>` : ''}
      <slot></slot>
    `;
  }
}

if (!customElements.get('il-code')) {
  customElements.define('il-code', DsCode);
}

declare global {
  interface HTMLElementTagNameMap { 'il-code': DsCode; }
}
