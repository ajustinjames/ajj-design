import { LitElement, html, css, type PropertyDeclarations } from 'lit';

export class DsSpinner extends LitElement {
  static styles = css`
    :host { display: inline-flex; }
    @keyframes hl-spin {
      from { transform: rotate(0deg); }
      to   { transform: rotate(360deg); }
    }
    .square {
      background: #FF4F00;
      border-radius: 0;
    }
    @media (prefers-reduced-motion: no-preference) {
      .square {
        animation: hl-spin 800ms steps(8, end) infinite;
      }
    }
    :host([size='sm']) .square { width: 12px; height: 12px; }
    :host([size='md']) .square { width: 20px; height: 20px; }
    :host([size='lg']) .square { width: 32px; height: 32px; }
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
        <div class="square"></div>
      </div>
    `;
  }
}

if (!customElements.get('hl-spinner')) {
  customElements.define('hl-spinner', DsSpinner);
}

declare global {
  interface HTMLElementTagNameMap { 'hl-spinner': DsSpinner; }
}
