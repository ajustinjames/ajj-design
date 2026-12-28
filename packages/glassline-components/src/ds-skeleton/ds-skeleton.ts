import { LitElement, css, nothing, type PropertyDeclarations, type PropertyValues } from 'lit';

export class DsSkeleton extends LitElement {
  static styles = css`
    :host {
      display: block;
      box-sizing: border-box;
      inline-size: var(--_w, var(--gl-skeleton-width, 100%));
      block-size: var(--_h, var(--gl-skeleton-height, 1em));
      border-radius: var(--gl-skeleton-radius, var(--gl-alias-radius-xs, 6px));
      background: var(
        --gl-skeleton-bg,
        color-mix(in srgb, var(--gl-alias-text-main, #1D1D1F) 10%, var(--gl-alias-surface-bg, rgba(255, 255, 255, 0.55)))
      );
      border: 1px solid var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35));
      -webkit-backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
      backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
      box-shadow: var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
    }

    :host([hidden]) {
      display: none !important;
    }

    :host([shape='block']) {
      block-size: var(--_h, var(--gl-skeleton-height, 48px));
      border-radius: var(--gl-skeleton-radius, var(--gl-alias-radius-md, 16px));
    }

    :host([shape='circle']) {
      inline-size: var(--_w, var(--gl-skeleton-width, 40px));
      block-size: var(--_h, var(--gl-skeleton-height, 40px));
      border-radius: var(--gl-skeleton-radius, 50%);
    }

    :host([animated]) {
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }

    @keyframes gl-skeleton-pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: 0.5;
      }
    }

    @media (prefers-reduced-motion: no-preference) {
      :host([animated]) {
        animation: gl-skeleton-pulse 1.6s ease-in-out infinite;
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

if (!customElements.get('gl-skeleton')) {
  customElements.define('gl-skeleton', DsSkeleton);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-skeleton': DsSkeleton;
  }
}
