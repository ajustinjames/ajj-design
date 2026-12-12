import { LitElement, html, css, type PropertyDeclarations } from 'lit';

export class DsSpinner extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
      --il-spinner-dot: 6px;
      --il-spinner-gap: 4px;
    }
    :host([size='sm']) { --il-spinner-dot: 4px; --il-spinner-gap: 3px; }
    :host([size='md']) { --il-spinner-dot: 6px; --il-spinner-gap: 4px; }
    :host([size='lg']) { --il-spinner-dot: 9px; --il-spinner-gap: 6px; }

    /* An ellipsis of full stops that fade in turn. No spinning, no bounce. */
    .dots {
      display: inline-flex;
      align-items: center;
      gap: var(--il-spinner-gap);
    }
    .dot {
      width: var(--il-spinner-dot);
      height: var(--il-spinner-dot);
      border-radius: var(--il-alias-radius-round, 50%);
      background: var(--il-spinner-color, var(--il-alias-text-accent, #8C1C2B));
    }
    @keyframes il-fade {
      0%, 80%, 100% { opacity: 0.25; }
      40%           { opacity: 1; }
    }
    @media (prefers-reduced-motion: no-preference) {
      .dot {
        animation: il-fade 1200ms ease-in-out infinite;
      }
      .dot:nth-child(2) { animation-delay: 160ms; }
      .dot:nth-child(3) { animation-delay: 320ms; }
    }
  `;

  static properties: PropertyDeclarations = {
    size: { type: String, reflect: true },
    label: { type: String },
  };

  declare size: 'sm' | 'md' | 'lg';
  declare label: string;

  constructor() {
    super();
    this.size = 'md';
    this.label = 'Loading';
  }

  render() {
    return html`
      <div role="status" aria-label="${this.label}">
        <span class="dots" aria-hidden="true">
          <span class="dot"></span><span class="dot"></span><span class="dot"></span>
        </span>
      </div>
    `;
  }
}

if (!customElements.get('il-spinner')) {
  customElements.define('il-spinner', DsSpinner);
}

declare global {
  interface HTMLElementTagNameMap { 'il-spinner': DsSpinner; }
}
