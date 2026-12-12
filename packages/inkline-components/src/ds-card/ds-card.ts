import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

export class DsCard extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
    :host {
      display: block;
      font-family: var(--il-card-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
      color: var(--il-card-color, var(--il-alias-text-main, #1C1A17));
      background: var(--il-card-bg, var(--il-alias-surface-bg, #FBF8F2));
      border-style: var(--il-card-border-style, solid);
      border-width: var(--il-card-border-width, var(--il-alias-surface-border-width, 1px));
      border-color: var(--il-card-border-color, var(--il-alias-surface-border, #CBC2B1));
      border-top-width: var(--il-card-border-top-width, var(--il-card-border-width, var(--il-alias-surface-border-width, 1px)));
      border-top-color: var(--il-card-border-top-color, var(--il-card-border-color, var(--il-alias-surface-border, #CBC2B1)));
      padding: var(--il-card-padding, var(--il-alias-surface-padding, 24px));
      border-radius: var(--il-card-radius, var(--il-alias-radius-default, 0px));
      box-shadow: none;
      transition: border-color var(--il-alias-transition-measured, 240ms cubic-bezier(0.2, 0, 0, 1));
    }

    /* Elevation is expressed with rule weight, never shadow:
       1 = hairline frame, 2 = heavy ink rule on top, 3 = double-rule frame. */
    :host([elevation='2']) {
      --il-card-border-top-width: var(--il-alias-border-rule, 2px);
      --il-card-border-top-color: var(--il-alias-rule-color-ink, #1C1A17);
    }
    :host([elevation='3']) {
      --il-card-border-style: double;
      --il-card-border-width: var(--il-alias-border-double, 3px);
      --il-card-border-color: var(--il-alias-rule-color-ink, #1C1A17);
    }

    :host([interactive]) {
      cursor: pointer;
    }
    :host([interactive]:hover),
    :host([interactive]:focus-within) {
      --il-card-border-color: var(--il-alias-rule-color-ink, #1C1A17);
    }
    :host([interactive]:has(*:focus-visible)) {
      outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
      outline-offset: var(--il-alias-focus-offset, 2px);
    }

    ::slotted([slot='header']) {
      display: block;
      margin: 0 0 var(--il-alias-space-3, 12px);
      font-family: var(--il-alias-font-display, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-type-title-size, 1.5rem);
      line-height: var(--il-alias-type-title-line-height, 1.25);
      font-weight: var(--il-alias-type-title-weight, 600);
    }

    @media (prefers-reduced-motion: reduce) {
      :host { transition: none; }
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

if (!customElements.get('il-card')) {
  customElements.define('il-card', DsCard);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-card': DsCard;
  }
}
