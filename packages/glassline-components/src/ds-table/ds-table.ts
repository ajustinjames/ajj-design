import { LitElement, html, css, type PropertyDeclarations } from 'lit';

export class DsTable extends LitElement {
  static styles = css`
    :host {
      display: block;
      overflow-x: auto;
      max-inline-size: 100%;
      border: 1px solid var(--gl-table-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
      border-radius: var(--gl-table-radius, var(--gl-alias-radius-md, 16px));
      background: var(--gl-table-bg, var(--gl-alias-surface-bg, rgba(255, 255, 255, 0.55)));
      -webkit-backdrop-filter: var(--gl-alias-vibrancy-base, blur(20px) saturate(180%));
      backdrop-filter: var(--gl-alias-vibrancy-base, blur(20px) saturate(180%));
      box-shadow:
        var(--gl-table-shadow, var(--gl-alias-shadow-1, 0 8px 32px rgba(0, 0, 0, 0.12))),
        var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
      --_gl-table-cell-px: var(--gl-table-cell-padding-x, 16px);
      --_gl-table-cell-py: var(--gl-table-cell-padding-y, 11px);
    }

    :host([density='compact']) {
      --_gl-table-cell-px: 12px;
      --_gl-table-cell-py: 6px;
    }

    :host([sticky-header]) {
      overflow: auto;
      max-block-size: var(--gl-table-max-height, 32rem);
    }
  `;

  static lightStyles = css`
    :where(gl-table > table) {
      inline-size: 100%;
      border-collapse: separate;
      border-spacing: 0;
      font-family: var(--gl-table-font, var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif));
      font-size: var(--gl-table-font-size, 14px);
      letter-spacing: -0.01em;
      color: var(--gl-alias-text-main, #1D1D1F);
    }

    :where(gl-table > table > caption) {
      caption-side: top;
      text-align: start;
      padding: 12px 16px 8px;
      font-size: var(--gl-alias-font-size-footnote, 13px);
      font-weight: var(--gl-alias-font-weight-bold, 600);
      color: var(--gl-alias-text-muted, rgba(60, 60, 67, 0.6));
      border-bottom: 1px solid var(--gl-table-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
    }

    :where(gl-table > table > thead > tr > th) {
      text-align: start;
      padding: var(--_gl-table-cell-py, 11px) var(--_gl-table-cell-px, 16px);
      font-size: var(--gl-alias-font-size-label, 11px);
      font-weight: var(--gl-alias-font-weight-bold, 600);
      letter-spacing: var(--gl-alias-tracking-wide, 0.02em);
      text-transform: uppercase;
      color: var(--gl-alias-text-muted, rgba(60, 60, 67, 0.6));
      background: var(--gl-table-header-bg, var(--gl-alias-surface-bg-strong, rgba(255, 255, 255, 0.72)));
      border-bottom: 1px solid var(--gl-table-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
    }

    :where(
      gl-table > table > tbody > tr > td,
      gl-table > table > tbody > tr > th,
      gl-table > table > tfoot > tr > td,
      gl-table > table > tfoot > tr > th
    ) {
      text-align: start;
      padding: var(--_gl-table-cell-py, 11px) var(--_gl-table-cell-px, 16px);
      border-bottom: 1px solid var(--gl-table-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
      font-variant-numeric: tabular-nums;
      vertical-align: middle;
    }

    :where(
      gl-table > table > tbody > tr:last-child > td,
      gl-table > table > tbody > tr:last-child > th
    ) {
      border-bottom: 0;
    }

    :where(
      gl-table[striped] > table > tbody > tr:nth-child(even) > td,
      gl-table[striped] > table > tbody > tr:nth-child(even) > th
    ) {
      background: var(--gl-table-stripe-bg, var(--gl-alias-surface-bg-alt, rgba(255, 255, 255, 0.40)));
    }

    :where(gl-table[sticky-header] > table > thead > tr > th) {
      position: sticky;
      inset-block-start: 0;
      z-index: 1;
      background: var(--gl-table-sticky-bg, var(--gl-alias-surface-bg-strong, rgba(255, 255, 255, 0.72)));
      -webkit-backdrop-filter: var(--gl-alias-vibrancy-base, blur(20px) saturate(180%));
      backdrop-filter: var(--gl-alias-vibrancy-base, blur(20px) saturate(180%));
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

if (!customElements.get('gl-table')) {
  customElements.define('gl-table', DsTable);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-table': DsTable;
  }
}
