import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

export class DsCard extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
    :host {
      display: block;
      font-family: var(--hl-card-font, var(--hl-alias-font-ui, 'Inter', system-ui, sans-serif));
      background: var(--hl-card-bg, var(--hl-alias-surface-bg, #FFFFFF));
      border: var(--hl-card-border-width, var(--hl-alias-surface-border-width, 1px)) solid var(--hl-card-border-color, var(--hl-alias-surface-border, #1A1A1A));
      padding: var(--hl-card-padding, var(--hl-alias-surface-padding, 24px));
      border-radius: var(--hl-card-radius, var(--hl-alias-radius-default, 0px));
      box-shadow: var(--hl-card-shadow, var(--hl-alias-shadow-1, 2px 2px 0px #000000));
      transition:
        transform var(--hl-alias-transition-snappy, 100ms linear),
        box-shadow var(--hl-alias-transition-snappy, 100ms linear);
    }

    :host([elevation='1']) { --hl-card-shadow: var(--hl-alias-shadow-1, 2px 2px 0px #000000); }
    :host([elevation='2']) { --hl-card-shadow: var(--hl-alias-shadow-2, 4px 4px 0px #000000); }
    :host([elevation='3']) { --hl-card-shadow: var(--hl-alias-shadow-3, 8px 8px 0px #000000); }

    :host([interactive]:hover),
    :host([interactive]:has(*:focus-visible)) {
      transform: translate(-1px, -1px);
      --hl-card-shadow: var(--hl-alias-shadow-2, 4px 4px 0px #000000);
    }
  `,
  ];

  static properties: PropertyDeclarations = {
    elevation: { type: Number, reflect: true },
    interactive: { type: Boolean, reflect: true },
  };

  declare elevation: 1 | 2 | 3;
  declare interactive: boolean;

  constructor() {
    super();
    this.elevation = 1;
    this.interactive = false;
  }

  render() {
    return html`
      <div part="root">
        <slot name="header"></slot>
        <slot></slot>
      </div>
    `;
  }
}

if (!customElements.get('hl-card')) {
  customElements.define('hl-card', DsCard);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-card': DsCard;
  }
}
