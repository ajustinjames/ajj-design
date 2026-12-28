import { LitElement, css, nothing, type PropertyDeclarations, type PropertyValues } from 'lit';

export class DsSkeleton extends LitElement {
  static styles = css`
    :host {
      display: block;
      box-sizing: border-box;
      inline-size: var(--_w, var(--il-skeleton-width, 100%));
      block-size: var(--_h, var(--il-skeleton-height, 1em));
      border-radius: var(--il-skeleton-radius, var(--il-alias-radius-default, 0px));
      background: var(--il-skeleton-bg, var(--il-alias-surface-bg-alt, #EFE8DA));
      border: var(--il-alias-border-hairline, 1px) solid var(--il-skeleton-border, var(--il-alias-rule-color, #CBC2B1));
      box-shadow: none;
    }

    :host([hidden]) {
      display: none !important;
    }

    :host([shape='block']) {
      block-size: var(--_h, var(--il-skeleton-height, 48px));
    }

    :host([shape='circle']) {
      inline-size: var(--_w, var(--il-skeleton-width, 40px));
      block-size: var(--_h, var(--il-skeleton-height, 40px));
    }

    @keyframes il-skeleton-fade {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.45; }
    }

    @media (prefers-reduced-motion: no-preference) {
      :host([animated]) {
        animation: il-skeleton-fade 1.6s ease-in-out infinite;
      }
    }
  `;

  static properties: PropertyDeclarations = {
    shape: { type: String, reflect: true },
    width: { type: String, reflect: true },
    height: { type: String, reflect: true },
    animated: { type: Boolean, reflect: true },
  };

  declare shape: 'text' | 'block' | 'circle';
  declare width?: string;
  declare height?: string;
  declare animated: boolean;

  constructor() {
    super();
    this.shape = 'text';
    this.animated = false;
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (
      !this.hasAttribute('aria-hidden') &&
      !this.hasAttribute('role') &&
      !this.hasAttribute('aria-label')
    ) {
      this.setAttribute('aria-hidden', 'true');
    }
  }

  protected willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('width')) {
      if (this.width) {
        this.style.setProperty('--_w', this.width);
      } else {
        this.style.removeProperty('--_w');
      }
    }
    if (changed.has('height')) {
      if (this.height) {
        this.style.setProperty('--_h', this.height);
      } else {
        this.style.removeProperty('--_h');
      }
    }
  }

  render() {
    return nothing;
  }
}

if (!customElements.get('il-skeleton')) {
  customElements.define('il-skeleton', DsSkeleton);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-skeleton': DsSkeleton;
  }
}
