import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('il-divider')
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

  @property({ type: String, reflect: true }) orientation: 'horizontal' | 'vertical' = 'horizontal';
  @property({ type: String, reflect: true }) tone: 'default' | 'muted' = 'default';

  constructor() {
    super();
    this.setAttribute('role', 'separator');
  }

  render() {
    return html``;
  }
}

declare global {
  interface HTMLElementTagNameMap { 'il-divider': DsDivider; }
}
