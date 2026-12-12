import { LitElement, html, css, nothing, type PropertyDeclarations } from 'lit';

export class DsBreadcrumb extends LitElement {
  static properties: PropertyDeclarations = {
    _items: { state: true },
  };

  private declare _items: Element[];

  constructor() {
    super();
    this._items = [];
  }

  static styles = css`
    :host { display: block; }
    nav ol {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      align-items: center;
      gap: 0;
      font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
      font-size: 11px;
    }
    li:not(.sep) {
      display: flex;
      align-items: center;
      color: var(--hl-alias-text-muted, #666666);
    }
    li:not(.sep) a {
      color: inherit;
      text-decoration: none;
    }
    li:not(.sep) a:hover {
      text-decoration: underline;
    }
    li:last-child {
      color: var(--hl-alias-text-main, #1A1A1A);
    }
    .sep {
      padding: 0 4px;
      color: var(--hl-alias-text-muted, #666666);
      user-select: none;
    }
  `;

  private _onSlotChange(e: Event) {
    this._items = (e.target as HTMLSlotElement).assignedElements({ flatten: true });
  }

  render() {
    return html`
      <slot @slotchange=${this._onSlotChange} style="display:none"></slot>
      <nav aria-label="breadcrumb">
        <ol>
          ${this._items.map((item, i) => html`
            ${i > 0 ? html`<li class="sep" aria-hidden="true">/</li>` : nothing}
            ${item.cloneNode(true)}
          `)}
        </ol>
      </nav>
    `;
  }
}

if (!customElements.get('hl-breadcrumb')) {
  customElements.define('hl-breadcrumb', DsBreadcrumb);
}

declare global {
  interface HTMLElementTagNameMap { 'hl-breadcrumb': DsBreadcrumb; }
}
