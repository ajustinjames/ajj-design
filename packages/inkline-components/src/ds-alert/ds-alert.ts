import { LitElement, html, css, type PropertyDeclarations } from 'lit';

export class DsAlert extends LitElement {
  static styles = css`
    :host {
      display: block;
      --il-alert-tone-color: var(--il-alias-status-info, #284B7D);
      background: var(--il-alert-bg, var(--il-alias-surface-bg, #FBF8F2));
      border-top: var(--il-alias-border-double, 3px) var(--il-alias-border-style-double, double) var(--il-alert-tone-color, #284B7D);
      border-bottom: var(--il-alias-border-hairline, 1px) solid var(--il-alias-rule-color, #CBC2B1);
      padding: var(--il-alias-space-4, 16px);
      box-shadow: none;
    }
    :host([tone='info'])    { --il-alert-tone-color: var(--il-alias-status-info, #284B7D); }
    :host([tone='success']) { --il-alert-tone-color: var(--il-alias-status-success, #2E6A3A); }
    :host([tone='warning']) { --il-alert-tone-color: var(--il-alias-status-warning, #8A5700); }
    :host([tone='error'])   { --il-alert-tone-color: var(--il-alias-status-error, #B42318); }
    .header {
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-type-overline-size, 1rem);
      font-weight: var(--il-alias-type-overline-weight, 600);
      line-height: var(--il-alias-type-overline-line-height, 1.2);
      font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
      letter-spacing: var(--il-alias-tracking-wide, 0.06em);
      color: var(--il-alert-tone-color, #284B7D);
      margin-bottom: var(--il-alias-space-1, 4px);
    }
    .body {
      font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
      font-size: var(--il-alias-type-ui-size, 1rem);
      line-height: var(--il-alias-line-height-normal, 1.5);
      font-variant-numeric: var(--il-alias-font-feature-figures-text, oldstyle-nums proportional-nums);
      color: var(--il-alias-text-main, #1C1A17);
    }
    .actions {
      margin-top: var(--il-alias-space-3, 12px);
    }
    [hidden] {
      display: none;
    }
  `;

  static properties: PropertyDeclarations = {
    tone: { type: String, reflect: true },
    _hasHeader: { state: true },
    _hasActions: { state: true },
  };

  declare tone: 'info' | 'success' | 'warning' | 'error';
  private declare _hasHeader: boolean;
  private declare _hasActions: boolean;

  // Empty header/actions rows collapse so they add no stray spacing.

  #onHeaderChange = (e: Event) => {
    this._hasHeader = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
  };

  #onActionsChange = (e: Event) => {
    this._hasActions = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
  };

  constructor() {
    super();
    this.tone = 'info';
    this._hasHeader = false;
    this._hasActions = false;
  }

  connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'alert');
    }
  }

  render() {
    return html`
      <div class="header" ?hidden=${!this._hasHeader}>
        <slot name="header" @slotchange=${this.#onHeaderChange}></slot>
      </div>
      <div class="body"><slot></slot></div>
      <div class="actions" ?hidden=${!this._hasActions}>
        <slot name="actions" @slotchange=${this.#onActionsChange}></slot>
      </div>
    `;
  }
}

if (!customElements.get('il-alert')) {
  customElements.define('il-alert', DsAlert);
}

declare global {
  interface HTMLElementTagNameMap { 'il-alert': DsAlert; }
}
