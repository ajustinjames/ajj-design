import { LitElement, html, css, type PropertyDeclarations } from 'lit';

export class DsTable extends LitElement {
  static styles = css`
    :host {
      display: block;
      overflow-x: auto;
      max-inline-size: 100%;
      border: 1px solid var(--hl-table-border, var(--hl-alias-surface-border, #1A1A1A));
      background: var(--hl-table-bg, var(--hl-alias-surface-bg, #FFFFFF));
      --_hl-table-cell-px: var(--hl-table-cell-padding-x, 12px);
      --_hl-table-cell-py: var(--hl-table-cell-padding-y, 8px);
    }

    :host([density='compact']) {
      --_hl-table-cell-px: 8px;
      --_hl-table-cell-py: 4px;
    }

    :host([sticky-header]) {
      overflow: auto;
      max-block-size: var(--hl-table-max-height, 32rem);
    }
  `;

  static lightStyles = css`
    :where(hl-table > table) {
      inline-size: 100%;
      border-collapse: separate;
      border-spacing: 0;
      font-family: var(--hl-table-font, var(--hl-alias-font-ui, 'Inter', system-ui, sans-serif));
      font-size: var(--hl-table-font-size, 13px);
      color: var(--hl-alias-text-main, #1A1A1A);
    }

    :where(hl-table > table > caption) {
      caption-side: top;
      text-align: start;
      padding: 8px 12px;
      font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
      font-size: var(--hl-alias-font-size-label, 11px);
      letter-spacing: var(--hl-alias-tracking-wide, 0.05em);
      text-transform: uppercase;
      color: var(--hl-alias-text-muted, #666666);
      border-bottom: 1px solid var(--hl-table-border, var(--hl-alias-surface-border, #1A1A1A));
      background: var(--hl-alias-surface-bg-alt, #F0F0EC);
    }

    :where(hl-table > table > thead > tr > th) {
      text-align: start;
      padding: var(--_hl-table-cell-py, 8px) var(--_hl-table-cell-px, 12px);
      font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
      font-size: var(--hl-alias-font-size-label, 11px);
      font-weight: var(--hl-alias-font-weight-bold, 600);
      letter-spacing: var(--hl-alias-tracking-wide, 0.05em);
      text-transform: uppercase;
      color: var(--hl-alias-text-main, #1A1A1A);
      background: var(--hl-table-header-bg, var(--hl-alias-surface-bg-alt, #F0F0EC));
      border-bottom: 1px solid var(--hl-table-border, var(--hl-alias-surface-border, #1A1A1A));
    }

    :where(
      hl-table > table > thead > tr > th:not(:last-child),
      hl-table > table > tbody > tr > td:not(:last-child),
      hl-table > table > tbody > tr > th:not(:last-child),
      hl-table > table > tfoot > tr > td:not(:last-child),
      hl-table > table > tfoot > tr > th:not(:last-child)
    ) {
      border-inline-end: 1px solid var(--hl-table-border, var(--hl-alias-surface-border, #1A1A1A));
    }

    :where(
      hl-table > table > tbody > tr > td,
      hl-table > table > tbody > tr > th,
      hl-table > table > tfoot > tr > td,
      hl-table > table > tfoot > tr > th
    ) {
      text-align: start;
      padding: var(--_hl-table-cell-py, 8px) var(--_hl-table-cell-px, 12px);
      border-bottom: 1px solid var(--hl-table-border, var(--hl-alias-surface-border, #1A1A1A));
      font-variant-numeric: tabular-nums;
      vertical-align: middle;
    }

    :where(
      hl-table > table > tbody > tr:last-child > td,
      hl-table > table > tbody > tr:last-child > th
    ) {
      border-bottom: 0;
    }

    :where(
      hl-table[striped] > table > tbody > tr:nth-child(even) > td,
      hl-table[striped] > table > tbody > tr:nth-child(even) > th
    ) {
      background: var(--hl-table-stripe-bg, var(--hl-alias-surface-bg-alt, #F0F0EC));
    }

    :where(hl-table[sticky-header] > table > thead > tr > th) {
      position: sticky;
      inset-block-start: 0;
      z-index: 1;
    }
  `;

  static properties: PropertyDeclarations = {
    density: { type: String, reflect: true },
    striped: { type: Boolean, reflect: true },
    stickyHeader: { type: Boolean, reflect: true, attribute: 'sticky-header' },
  };

  declare density: 'default' | 'compact';
  declare striped: boolean;
  declare stickyHeader: boolean;

  constructor() {
    super();
    this.density = 'default';
    this.striped = false;
    this.stickyHeader = false;
  }

  connectedCallback(): void {
    super.connectedCallback();
    const root = this.getRootNode() as Document | ShadowRoot;
    const sheet = DsTable.lightStyles.styleSheet;
    if (sheet && 'adoptedStyleSheets' in root && !root.adoptedStyleSheets.includes(sheet)) {
      try {
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      } catch {
        // Ignore cross-document adoption errors.
      }
    }
  }

  render() {
    return html`<slot></slot>`;
  }
}

if (!customElements.get('hl-table')) {
  customElements.define('hl-table', DsTable);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-table': DsTable;
  }
}
