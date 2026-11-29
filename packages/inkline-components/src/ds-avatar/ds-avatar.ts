import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

const SIZES: Record<string, string> = { sm: '24px', md: '40px', lg: '64px' };

@customElement('il-avatar')
export class DsAvatar extends LitElement {
  static styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      border-radius: var(--il-avatar-radius, var(--il-alias-radius-default, 0px));
      border: var(--il-alias-border-hairline, 1px) solid var(--il-avatar-border, var(--il-alias-rule-color-strong, #7D7567));
      box-shadow: none;
      overflow: hidden;
      background: var(--il-avatar-bg, var(--il-alias-surface-bg-alt, #EFE8DA));
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: 1rem;
      font-weight: var(--il-alias-font-weight-bold, 600);
      font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
      letter-spacing: var(--il-alias-tracking-wide, 0.06em);
      color: var(--il-alias-text-main, #1C1A17);
    }
    :host([size='sm']) { font-size: 0.75rem; }
    :host([size='lg']) { font-size: 1.5rem; }
    ::slotted(img) {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      filter: var(--il-avatar-image-filter, none);
    }
    .initials { pointer-events: none; }
    slot[name='image'] { display: contents; }
  `;

  @property({ type: String, reflect: true }) size: 'sm' | 'md' | 'lg' = 'md';
  @property({ type: String }) initials?: string;
  @state() private _mode: 'image' | 'initials' | 'empty' = 'empty';

  connectedCallback(): void {
    super.connectedCallback();
    this.#updateSize();
  }

  updated(): void {
    this.#updateSize();
  }

  #updateSize(): void {
    const s = SIZES[this.size] ?? '40px';
    this.style.width = s;
    this.style.height = s;
  }

  #onSlotChange(e: Event): void {
    const slot = e.target as HTMLSlotElement;
    const hasImage = slot.assignedElements().length > 0;
    this._mode = hasImage ? 'image' : this.initials ? 'initials' : 'empty';
    this.setAttribute('data-mode', this._mode);
  }

  willUpdate(): void {
    if (this._mode !== 'image') {
      this._mode = this.initials ? 'initials' : 'empty';
      this.setAttribute('data-mode', this._mode);
    }
  }

  render() {
    return html`
      <slot name="image" @slotchange=${this.#onSlotChange}></slot>
      ${this._mode === 'initials' ? html`<span class="initials">${this.initials}</span>` : ''}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap { 'il-avatar': DsAvatar; }
}
