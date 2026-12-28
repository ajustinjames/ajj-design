import { LitElement, css, nothing, type PropertyDeclarations, type PropertyValues } from 'lit';

export class DsSkeleton extends LitElement {
  static styles = css`
    :host {
      display: block;
      box-sizing: border-box;
      inline-size: var(--_w, var(--hl-skeleton-width, 100%));
      block-size: var(--_h, var(--hl-skeleton-height, 1em));
      border-radius: var(--hl-skeleton-radius, var(--hl-alias-radius-default, 0px));
      background: var(--hl-skeleton-bg, color-mix(in srgb, var(--hl-alias-text-main, #1A1A1A) 12%, var(--hl-alias-surface-bg-alt, #F0F0EC)));
    }

    :host([hidden]) {
      display: none !important;
    }

    :host([shape='block']) {
      block-size: var(--_h, var(--hl-skeleton-height, 48px));
    }

    :host([shape='circle']) {
      inline-size: var(--_w, var(--hl-skeleton-width, 40px));
      block-size: var(--_h, var(--hl-skeleton-height, 40px));
    }

    @keyframes hl-skeleton-pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: 0.45;
      }
    }

    @media (prefers-reduced-motion: no-preference) {
      :host([animated]) {
        animation: hl-skeleton-pulse 1.4s ease-in-out infinite;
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
    if (!this.hasAttribute('aria-hidden') && !this.hasAttribute('role') && !this.hasAttribute('aria-label')) {
      this.setAttribute('aria-hidden', 'true');
    }
  }

  protected override willUpdate(changed: PropertyValues): void {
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

if (!customElements.get('hl-skeleton')) {
  customElements.define('hl-skeleton', DsSkeleton);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-skeleton': DsSkeleton;
  }
}
