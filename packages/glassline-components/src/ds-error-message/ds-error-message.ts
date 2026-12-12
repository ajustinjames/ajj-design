import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { AriaAssociationController } from '../foundations/aria-association-controller.js';

export class DsErrorMessage extends LitElement {
  static styles = css`
    :host {
      display: inline-block;
      font-family: var(--gl-error-message-font, var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif));
      font-size: var(--gl-error-message-font-size, var(--gl-alias-font-size-footnote, 13px));
      color: var(--gl-error-message-color, var(--gl-alias-status-error, #D70015));
    }
    :host::before {
      content: '■ ';
    }
  `;

  static properties: PropertyDeclarations = {
    for: { type: String, reflect: true },
  };

  declare for?: string;

  #aria = new AriaAssociationController(this, {
    attribute: 'aria-errormessage',
    target: () => this.for,
    also: { 'aria-invalid': 'true' },
  });

  render() {
    return html`<slot></slot>`;
  }
}

if (!customElements.get('gl-error-message')) {
  customElements.define('gl-error-message', DsErrorMessage);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-error-message': DsErrorMessage;
  }
}
