import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';

@customElement('il-tag')
export class DsTag extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-family: var(--il-tag-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
      font-size: var(--il-alias-type-caption-size, 0.875rem);
      font-style: italic;
      line-height: 1.3;
      padding: 1px 8px;
      border-radius: 0;
      border: var(--il-alias-border-hairline, 1px) solid var(--il-tag-border, var(--il-alias-rule-color-strong, #7D7567));
      color: var(--il-tag-color, var(--il-alias-text-main, #1C1A17));
      background: transparent;
      box-shadow: none;
    }
    ::slotted([slot='dismiss']) {
      background: none;
      border: none;
      cursor: pointer;
      padding: 0 0 0 2px;
      font: inherit;
      font-style: normal;
      color: inherit;
      line-height: 1;
    }
    ::slotted([slot='dismiss']:focus-visible) {
      outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
      outline-offset: 1px;
    }
  `;

  @property({ type: Boolean, reflect: true }) dismissible = false;

  render() {
    return html`
      <slot></slot>
      ${this.dismissible ? html`<slot name="dismiss"></slot>` : ''}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap { 'il-tag': DsTag; }
}
