import { LitElement, html, css, type PropertyDeclarations } from 'lit';

export class DsBadge extends LitElement {
  static styles = css`
    :host {
      display: inline-block;
      font-family: var(--il-badge-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
      font-size: var(--il-badge-font-size, var(--il-alias-type-caption-size, 0.875rem));
      font-weight: var(--il-alias-font-weight-bold, 600);
      font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
      font-variant-numeric: var(--il-alias-font-feature-figures-data, lining-nums tabular-nums);
      letter-spacing: var(--il-alias-tracking-wide, 0.06em);
      line-height: 1.2;
      padding: 1px 6px;
      border-radius: 0;
      border: var(--il-alias-border-hairline, 1px) solid var(--il-badge-border, currentColor);
      box-shadow: none;
    }
    :host([tone='default']) {
      color: var(--il-alias-text-main, #1C1A17);
      background: transparent;
    }
    :host([tone='accent']) {
      color: var(--il-alias-text-accent, #8C1C2B);
    }
    :host([tone='success']) {
      color: var(--il-alias-status-success, #2E6A3A);
    }
    :host([tone='error']) {
      color: var(--il-alias-status-error, #B42318);
    }
    :host([tone='warning']) {
      color: var(--il-alias-status-warning, #8A5700);
    }
  `;

  static properties: PropertyDeclarations = {
    tone: { type: String, reflect: true },
  };

  declare tone: 'default' | 'accent' | 'success' | 'error' | 'warning';

  constructor() {
    super();
    this.tone = 'default';
  }

  render() {
    return html`<slot></slot>`;
  }
}

if (!customElements.get('il-badge')) {
  customElements.define('il-badge', DsBadge);
}

declare global {
  interface HTMLElementTagNameMap { 'il-badge': DsBadge; }
}
