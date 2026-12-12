import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { AriaAssociationController } from '../foundations/aria-association-controller.js';

export class DsHelperText extends LitElement {
  static styles = css`
    :host {
      display: inline-block;
      font-family: var(--il-helper-text-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
      font-size: var(--il-helper-text-font-size, var(--il-alias-type-caption-size, 0.875rem));
      line-height: var(--il-alias-type-caption-line-height, 1.4);
      font-style: var(--il-helper-text-font-style, italic);
      font-variant-numeric: var(--il-alias-font-feature-figures-text, oldstyle-nums proportional-nums);
      color: var(--il-helper-text-color, var(--il-alias-text-muted, #5E574C));
    }
  `;

  static properties: PropertyDeclarations = {
    for: { type: String, reflect: true },
  };

  declare for?: string;

  #aria = new AriaAssociationController(this, {
    attribute: 'aria-describedby',
    target: () => this.for,
  });

  render() {
    return html`<slot></slot>`;
  }
}

if (!customElements.get('il-helper-text')) {
  customElements.define('il-helper-text', DsHelperText);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-helper-text': DsHelperText;
  }
}
