import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

export class DsLink extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
    :host {
      display: inline;
    }
    ::slotted(a) {
      font-family: var(--il-link-font, inherit);
      color: var(--il-link-color, var(--il-alias-text-main, #1C1A17));
      text-decoration: underline;
      text-decoration-color: var(--il-link-underline-color, var(--il-alias-text-accent, #8C1C2B));
      text-decoration-thickness: 1px;
      text-underline-offset: 0.18em;
      text-decoration-skip-ink: auto;
      outline: var(--il-alias-focus-width, 2px) solid transparent;
      outline-offset: var(--il-alias-focus-offset, 2px);
      border-radius: 0;
      transition:
        text-decoration-thickness var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
        text-decoration-color     var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
        color                     var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
    }
    ::slotted(a:hover) {
      text-decoration-thickness: 2px;
    }
    ::slotted(a:focus-visible) {
      outline-color: var(--il-alias-focus-color, #8C1C2B);
      text-decoration-thickness: 2px;
    }
    :host([tone='muted']) ::slotted(a) {
      color: var(--il-alias-text-muted, #5E574C);
      text-decoration-color: currentColor;
    }
    :host([tone='accent']) ::slotted(a) {
      color: var(--il-alias-text-accent, #8C1C2B);
      text-decoration-color: currentColor;
    }
    @media (prefers-reduced-motion: reduce) {
      ::slotted(a) { transition: none; }
    }
  `,
  ];

  static properties: PropertyDeclarations = {
    tone: { type: String, reflect: true },
  };

  declare tone: 'default' | 'muted' | 'accent';

  constructor() {
    super();
    this.tone = 'default';
  }

  render() {
    return html`<slot></slot>`;
  }
}

if (!customElements.get('il-link')) {
  customElements.define('il-link', DsLink);
}

declare global {
  interface HTMLElementTagNameMap { 'il-link': DsLink; }
}
