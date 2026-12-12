import { LitElement, html, css, nothing, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

export class DsBreadcrumb extends LitElement {
  static properties: PropertyDeclarations = {
    _items: { state: true },
  };

  private declare _items: Element[];

  constructor() {
    super();
    this._items = [];
  }

  static styles = [
    reducedMotionTransitions,
    css`
    :host { display: block; }
    nav ol {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0;
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-type-caption-size, 0.875rem);
      font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
      letter-spacing: var(--il-alias-tracking-wide, 0.06em);
    }
    li:not(.sep) {
      display: flex;
      align-items: baseline;
      color: var(--il-alias-text-muted, #5E574C);
    }
    li:not(.sep) a {
      color: inherit;
      text-decoration: underline;
      text-decoration-color: transparent;
      text-decoration-thickness: 1px;
      text-underline-offset: 0.2em;
      transition: text-decoration-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
    }
    li:not(.sep) a:hover,
    li:not(.sep) a:focus-visible {
      text-decoration-color: var(--il-alias-text-accent, #8C1C2B);
    }
    li:not(.sep) a:focus-visible {
      outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
      outline-offset: var(--il-alias-focus-offset, 2px);
    }
    li:last-child {
      color: var(--il-alias-text-main, #1C1A17);
    }
    .sep {
      padding: 0 0.5em;
      color: var(--il-alias-text-muted, #5E574C);
      user-select: none;
    }
    @media (prefers-reduced-motion: reduce) {
      li:not(.sep) a { transition: none; }
    }
  `,
  ];

  private _onSlotChange(e: Event) {
    this._items = (e.target as HTMLSlotElement).assignedElements({ flatten: true });
  }

  render() {
    return html`
      <slot @slotchange=${this._onSlotChange} style="display:none"></slot>
      <nav aria-label="breadcrumb">
        <ol>
          ${this._items.map((item, i) => html`
            ${i > 0 ? html`<li class="sep" aria-hidden="true">›</li>` : nothing}
            ${item.cloneNode(true)}
          `)}
        </ol>
      </nav>
    `;
  }
}

if (!customElements.get('il-breadcrumb')) {
  customElements.define('il-breadcrumb', DsBreadcrumb);
}

declare global {
  interface HTMLElementTagNameMap { 'il-breadcrumb': DsBreadcrumb; }
}
