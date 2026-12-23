import { LitElement, html, css, type PropertyDeclarations } from 'lit';

export class DsTable extends LitElement {
  static styles = css`
    :host {
      display: block;
      overflow-x: auto;
      max-inline-size: 100%;
      border-radius: 0;
      box-shadow: none;
      --_il-table-cell-px: var(--il-table-cell-padding-x, 12px);
      --_il-table-cell-py: var(--il-table-cell-padding-y, 9px);
    }

    :host([density='compact']) {
      --_il-table-cell-px: 8px;
      --_il-table-cell-py: 5px;
    }

    :host([sticky-header]) {
      overflow: auto;
      max-block-size: var(--il-table-max-height, 32rem);
    }
  `;

  /* Broadsheet editorial table: horizontal rules only, heavy top/bottom rules,
     true small-caps headers, lining tabular figures in data cells, zero shadows. */
  static lightStyles = css`
    :where(il-table > table) {
      inline-size: 100%;
      border-collapse: separate;
      border-spacing: 0;
      border-block-start: var(--il-alias-border-rule, 2px) solid var(--il-alias-rule-color-ink, #1C1A17);
      border-block-end: var(--il-alias-border-rule, 2px) solid var(--il-alias-rule-color-ink, #1C1A17);
      background: var(--il-table-bg, var(--il-alias-surface-bg, #FBF8F2));
      box-shadow: none;
      font-family: var(--il-table-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
      font-size: var(--il-table-font-size, var(--il-alias-type-ui-size, 1rem));
      line-height: var(--il-alias-type-ui-line-height, 1.4);
      color: var(--il-alias-text-main, #1C1A17);
    }

    :where(il-table > table > caption) {
      caption-side: top;
      text-align: start;
      padding: 0 0 8px;
      font-size: var(--il-alias-type-caption-size, 0.875rem);
      font-style: italic;
      color: var(--il-alias-text-muted, #5E574C);
    }

    :where(il-table > table > thead > tr > th) {
      text-align: start;
      padding: var(--_il-table-cell-py, 9px) var(--_il-table-cell-px, 12px);
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-type-overline-size, 1rem);
      font-weight: var(--il-alias-type-overline-weight, 600);
      font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
      letter-spacing: var(--il-alias-tracking-wide, 0.06em);
      color: var(--il-alias-text-main, #1C1A17);
      background: var(--il-table-header-bg, var(--il-alias-surface-bg, #FBF8F2));
      border-inline: 0;
      border-block-start: 0;
      border-block-end: var(--il-alias-border-hairline, 1px) solid var(--il-alias-rule-color-ink, #1C1A17);
      box-shadow: none;
    }

    :where(
      il-table > table > tbody > tr > td,
      il-table > table > tbody > tr > th,
      il-table > table > tfoot > tr > td,
      il-table > table > tfoot > tr > th
    ) {
      text-align: start;
      padding: var(--_il-table-cell-py, 9px) var(--_il-table-cell-px, 12px);
      border-inline: 0;
      border-block-start: 0;
      border-block-end: var(--il-alias-border-hairline, 1px) solid var(--il-alias-rule-color, #CBC2B1);
      font-variant-numeric: var(--il-alias-font-feature-figures-data, lining-nums tabular-nums);
      vertical-align: baseline;
      box-shadow: none;
    }

    :where(
      il-table > table > tbody > tr:last-child > td,
      il-table > table > tbody > tr:last-child > th
    ) {
      border-block-end: 0;
    }

    :where(
      il-table[striped] > table > tbody > tr:nth-child(even) > td,
      il-table[striped] > table > tbody > tr:nth-child(even) > th
    ) {
      background: var(--il-table-stripe-bg, var(--il-alias-surface-bg-alt, #EFE8DA));
    }

    :where(il-table[sticky-header] > table > thead > tr > th) {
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

if (!customElements.get('il-table')) {
  customElements.define('il-table', DsTable);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-table': DsTable;
  }
}
