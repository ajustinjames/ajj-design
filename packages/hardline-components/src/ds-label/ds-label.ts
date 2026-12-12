import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';
import { AriaAssociationController } from '../foundations/aria-association-controller.js';

export class DsLabel extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
    :host {
      display: block;
      font-family: var(--hl-label-font, var(--hl-alias-font-technical, 'JetBrains Mono', monospace));
      font-size: var(--hl-label-size, var(--hl-alias-font-size-label, 11px));
      color: var(--hl-label-color, var(--hl-alias-text-main, #1A1A1A));
      letter-spacing: var(--hl-label-letter-spacing, var(--hl-alias-tracking-wide, 0.05em));
      margin-bottom: var(--hl-label-margin-bottom, var(--hl-alias-space-1, 4px));
      text-transform: uppercase;
      transition: color var(--hl-alias-transition-smooth, 200ms ease);
    }

    :host([tone='muted'])  { color: var(--hl-alias-text-muted, #666666); }
    :host([tone='accent']) { color: var(--hl-global-color-accent, #FF4F00); }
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

if (!customElements.get('hl-label')) {
  customElements.define('hl-label', DsLabel);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-label': DsLabel;
  }
}
