import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { AriaAssociationController } from '../foundations/aria-association-controller.js';

export class DsErrorMessage extends LitElement {
  static styles = css`
    :host {
      display: inline-block;
      font-family: var(--hl-error-message-font, var(--hl-alias-font-technical, 'JetBrains Mono', monospace));
      font-size: var(--hl-error-message-font-size, var(--hl-alias-font-size-label, 11px));
      color: var(--hl-error-message-color, var(--hl-alias-status-error, #CC0000));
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

if (!customElements.get('hl-error-message')) {
  customElements.define('hl-error-message', DsErrorMessage);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-error-message': DsErrorMessage;
  }
}
