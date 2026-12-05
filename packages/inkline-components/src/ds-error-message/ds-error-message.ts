import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { AriaAssociationController } from '../foundations/aria-association-controller.js';

@customElement('il-error-message')
export class DsErrorMessage extends LitElement {
  static styles = css`
    :host {
      display: inline-block;
      font-family: var(--il-error-message-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
      font-size: var(--il-error-message-font-size, var(--il-alias-type-caption-size, 0.875rem));
      line-height: var(--il-alias-type-caption-line-height, 1.4);
      font-style: italic;
      font-variant-numeric: var(--il-alias-font-feature-figures-text, oldstyle-nums proportional-nums);
      color: var(--il-error-message-color, var(--il-alias-status-error, #B42318));
    }
    /* A non-color cue that is hidden from assistive tech (empty alt text). */
    :host::before {
      content: '\\00D7\\00A0' / '';
      font-style: normal;
      font-weight: var(--il-alias-font-weight-bold, 600);
    }
  `;

  @property({ type: String, reflect: true }) for?: string;

  #aria = new AriaAssociationController(this, {
    attribute: 'aria-errormessage',
    target: () => this.for,
    also: { 'aria-invalid': 'true' },
  });

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'il-error-message': DsErrorMessage;
  }
}
