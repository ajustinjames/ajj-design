import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { AriaAssociationController } from '../foundations/aria-association-controller.js';

export class DsHelperText extends LitElement {
  static styles = css`
    :host {
      display: inline-block;
      font-family: var(--hl-helper-text-font, var(--hl-alias-font-technical, 'JetBrains Mono', monospace));
      font-size: var(--hl-helper-text-font-size, var(--hl-alias-font-size-label, 11px));
      color: var(--hl-helper-text-color, var(--hl-alias-text-muted, #666666));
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

if (!customElements.get('hl-helper-text')) {
  customElements.define('hl-helper-text', DsHelperText);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-helper-text': DsHelperText;
  }
}
