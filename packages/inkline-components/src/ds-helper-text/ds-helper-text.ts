import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { AriaAssociationController } from '../foundations/aria-association-controller.js';

@customElement('il-helper-text')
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

  @property({ type: String, reflect: true }) for?: string;

  #aria = new AriaAssociationController(this, {
    attribute: 'aria-describedby',
    target: () => this.for,
  });

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'il-helper-text': DsHelperText;
  }
}
