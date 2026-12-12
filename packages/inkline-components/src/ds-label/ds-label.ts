import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';
import { AriaAssociationController } from '../foundations/aria-association-controller.js';

export class DsLabel extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
    :host {
      display: block;
      font-family: var(--il-label-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
      font-size: var(--il-label-size, var(--il-alias-font-size-label, 1rem));
      font-weight: var(--il-label-weight, var(--il-alias-type-overline-weight, 600));
      font-variant-caps: var(--il-label-font-variant-caps, var(--il-alias-font-feature-small-caps, all-small-caps));
      line-height: var(--il-alias-type-overline-line-height, 1.2);
      color: var(--il-label-color, var(--il-alias-text-main, #1C1A17));
      letter-spacing: var(--il-label-letter-spacing, var(--il-alias-tracking-wide, 0.06em));
      margin-bottom: var(--il-label-margin-bottom, var(--il-alias-space-1, 4px));
      transition: color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
    }

    :host([tone='muted'])  { color: var(--il-alias-text-muted, #5E574C); }
    :host([tone='accent']) { color: var(--il-alias-text-accent, #8C1C2B); }

    @media (prefers-reduced-motion: reduce) {
      :host { transition: none; }
    }
  `,
  ];

  static properties: PropertyDeclarations = {
    for: { type: String, reflect: true },
    tone: { type: String, reflect: true },
  };

  declare for?: string;
  declare tone: 'default' | 'muted' | 'accent';

  constructor() {
    super();
    this.tone = 'default';
  }

  #aria = new AriaAssociationController(this, {
    attribute: 'aria-labelledby',
    target: () => this.for,
  });

  render() {
    return html`<span part="root"><slot></slot></span>`;
  }
}

if (!customElements.get('il-label')) {
  customElements.define('il-label', DsLabel);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-label': DsLabel;
  }
}
