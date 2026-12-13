import { LitElement, html, css, nothing, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';

declare global {
  // eslint-disable-next-line no-var
  var __DEV__: boolean | undefined;
}

const SUPPORTS_CLOSEDBY =
  typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

export class DsDialog extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        display: contents;
        --_il-dialog-w: var(--il-dialog-width-md, 34rem);
      }

      :host([size='sm']) { --_il-dialog-w: var(--il-dialog-width-sm, 24rem); }
      :host([size='md']) { --_il-dialog-w: var(--il-dialog-width-md, 34rem); }
      :host([size='lg']) { --_il-dialog-w: var(--il-dialog-width-lg, 46rem); }

      [hidden] {
        display: none !important;
      }

      dialog {
        margin: auto;
        padding: 0;
        border: var(--il-alias-border-double, 3px) double var(--il-dialog-border, var(--il-alias-rule-color-ink, #1C1A17));
        border-radius: 0;
        background: var(--il-dialog-bg, var(--il-alias-surface-bg, #FBF8F2));
        color: var(--il-dialog-color, var(--il-alias-text-main, #1C1A17));
        box-shadow: none;
        inline-size: min(var(--_il-dialog-w), calc(100vw - 2 * var(--il-dialog-gutter, 16px)));
        max-inline-size: none;
        max-block-size: calc(100dvh - 2 * var(--il-dialog-gutter, 16px));
        font-family: var(--il-dialog-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
        overflow: hidden;
        opacity: 1;
        transition:
          opacity var(--il-alias-transition-measured, 240ms cubic-bezier(0.2, 0, 0, 1)),
          overlay var(--il-alias-transition-measured, 240ms cubic-bezier(0.2, 0, 0, 1)) allow-discrete,
          display var(--il-alias-transition-measured, 240ms cubic-bezier(0.2, 0, 0, 1)) allow-discrete;
      }

      @starting-style {
        dialog[open] {
          opacity: 0;
        }
      }

      dialog::backdrop {
        background: var(--il-dialog-backdrop, rgba(28, 26, 23, 0.35));
        backdrop-filter: none;
        background-image: none;
        opacity: 1;
        transition:
          opacity var(--il-alias-transition-measured, 240ms cubic-bezier(0.2, 0, 0, 1)),
          overlay var(--il-alias-transition-measured, 240ms cubic-bezier(0.2, 0, 0, 1)) allow-discrete,
          display var(--il-alias-transition-measured, 240ms cubic-bezier(0.2, 0, 0, 1)) allow-discrete;
      }

      @starting-style {
        dialog[open]::backdrop {
          opacity: 0;
        }
      }

      .surface {
        display: flex;
        flex-direction: column;
        max-block-size: calc(100dvh - 2 * var(--il-dialog-gutter, 16px));
      }

      header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--il-alias-space-3, 12px);
        padding: var(--il-dialog-header-padding, 16px 20px 12px);
        border-bottom: var(--il-alias-border-hairline, 1px) solid var(--il-alias-rule-color, #CBC2B1);
        font-family: var(--il-alias-font-display, 'Source Serif 4', Georgia, serif);
        font-size: var(--il-dialog-header-size, var(--il-alias-type-title-size, 1.5rem));
        line-height: var(--il-alias-type-title-line-height, 1.25);
        font-weight: var(--il-alias-type-title-weight, 600);
        flex-shrink: 0;
      }

      .body {
        padding: var(--il-dialog-body-padding, 16px 20px);
        overflow: auto;
        font-size: var(--il-alias-type-body-size, 1.125rem);
        line-height: var(--il-alias-type-body-line-height, 1.6);
        font-variant-numeric: var(--il-alias-font-feature-figures-text, oldstyle-nums proportional-nums);
        flex: 1 1 auto;
      }

      footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: var(--il-alias-space-2, 8px);
        padding: var(--il-dialog-footer-padding, 12px 20px 16px);
        border-top: var(--il-alias-border-hairline, 1px) solid var(--il-alias-rule-color, #CBC2B1);
        flex-shrink: 0;
      }

      @media (prefers-reduced-motion: reduce) {
        dialog,
        dialog::backdrop {
          transition: none;
        }
      }
    `,
  ];

  static properties: PropertyDeclarations = {
    open: { type: Boolean, reflect: true },
    size: { type: String, reflect: true },
    closedby: { type: String, reflect: true },
    label: { type: String, reflect: true },
    _hasHeader: { state: true },
    _hasFooter: { state: true },
  };

  declare open: boolean;
  declare size: 'sm' | 'md' | 'lg';
  declare closedby?: 'any' | 'closerequest' | 'none';
  declare label?: string;
  private declare _hasHeader: boolean;
  private declare _hasFooter: boolean;

  #pointerDownOnBackdrop = false;

  constructor() {
    super();
    this.open = false;
    this.size = 'md';
    this._hasHeader = false;
    this._hasFooter = false;
  }

  get #dialog(): HTMLDialogElement | null {
    return this.shadowRoot?.querySelector('dialog') ?? null;
  }

  get returnValue(): string {
    return this.#dialog?.returnValue ?? '';
  }

  set returnValue(value: string) {
    const dlg = this.#ensureRendered();
    if (dlg) dlg.returnValue = value;
  }

  #ensureRendered(): HTMLDialogElement | null {
    if (this.isUpdatePending) {
      this.performUpdate();
    }
    return this.#dialog;
  }

  #hasHeaderChild(): boolean {
    return this._hasHeader || Boolean(this.querySelector(':scope > [slot="header"]'));
  }

  #warnIfUnnamed(): void {
    if (globalThis.__DEV__ !== false && !this.#hasHeaderChild() && !this.label && !this.getAttribute('aria-label')) {
      console.warn('<il-dialog>: provide slot="header", a `label`, or an `aria-label` attribute for an accessible dialog name.');
    }
  }

  showModal(): void {
    const dlg = this.#ensureRendered();
    if (!dlg || dlg.open) return;
    this.#warnIfUnnamed();
    dlg.showModal();
    this.open = true;
  }

  show(): void {
    const dlg = this.#ensureRendered();
    if (!dlg || dlg.open) return;
    this.#warnIfUnnamed();
    dlg.show();
    this.open = true;
  }

  close(returnValue?: string): void {
    const dlg = this.#ensureRendered();
    if (!dlg || !dlg.open) {
      this.open = false;
      return;
    }
    dlg.close(returnValue);
    this.open = false;
  }

  requestClose(returnValue?: string): void {
    const dlg = this.#ensureRendered();
    if (!dlg || !dlg.open) return;
    if (typeof (dlg as HTMLDialogElement & { requestClose?: (v?: string) => void }).requestClose === 'function') {
      (dlg as HTMLDialogElement & { requestClose: (v?: string) => void }).requestClose(returnValue);
    } else {
      const cancelEv = new Event('cancel', { cancelable: true });
      if (this.dispatchEvent(cancelEv)) {
        dlg.close(returnValue);
      }
    }
  }

  #onSubmit = (e: SubmitEvent): void => {
    if (e.defaultPrevented) return;
    const form = e.target;
    if (!(form instanceof HTMLFormElement) || form.getAttribute('method')?.toLowerCase() !== 'dialog') return;
    if (form.closest('il-dialog') !== this) return;
    e.preventDefault();
    const submitter = e.submitter as (HTMLButtonElement | HTMLInputElement | null);
    this.close(submitter?.value ?? '');
  };

  #onCommand = (e: Event): void => {
    const cmd = (e as Event & { command?: string }).command;
    if (cmd === '--show-modal') this.showModal();
    else if (cmd === '--show') this.show();
    else if (cmd === '--close') this.close();
  };

  connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener('submit', this.#onSubmit as EventListener);
    this.addEventListener('command', this.#onCommand);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('submit', this.#onSubmit as EventListener);
    this.removeEventListener('command', this.#onCommand);
    const dlg = this.#dialog;
    if (dlg?.open) {
      dlg.close();
    }
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has('open') && this.isConnected) {
      const dlg = this.#dialog;
      if (!dlg) return;
      if (this.open && !dlg.open) {
        this.#warnIfUnnamed();
        dlg.showModal();
      } else if (!this.open && dlg.open) {
        dlg.close();
      }
    }
  }

  #onHeaderSlotChange = (e: Event): void => {
    this._hasHeader = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
  };

  #onFooterSlotChange = (e: Event): void => {
    this._hasFooter = (e.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
  };

  #onClose = (): void => {
    if (!this.#dialog?.open) {
      this.open = false;
    }
    this.dispatchEvent(new Event('close'));
  };

  #onCancel = (e: Event): void => {
    if (this.closedby === 'none' && !SUPPORTS_CLOSEDBY) {
      e.preventDefault();
      return;
    }
    const forwarded = new Event('cancel', { cancelable: true });
    if (!this.dispatchEvent(forwarded)) {
      e.preventDefault();
    }
  };

  #onPointerDown = (e: PointerEvent): void => {
    this.#pointerDownOnBackdrop = e.target === e.currentTarget;
  };

  #onDialogClick = (e: MouseEvent): void => {
    if (SUPPORTS_CLOSEDBY) return;
    if (this.closedby === 'any' && this.#pointerDownOnBackdrop && e.target === e.currentTarget) {
      this.requestClose();
    }
    this.#pointerDownOnBackdrop = false;
  };

  render() {
    const resolvedLabel = this.label || this.getAttribute('aria-label') || undefined;
    const hasHeader = this.#hasHeaderChild();
    return html`
      <dialog
        part="dialog"
        aria-labelledby=${resolvedLabel ? nothing : hasHeader ? 'header' : nothing}
        aria-label=${resolvedLabel ?? nothing}
        closedby=${this.closedby ?? nothing}
        @close=${this.#onClose}
        @cancel=${this.#onCancel}
        @pointerdown=${this.#onPointerDown}
        @click=${this.#onDialogClick}
      >
        <div class="surface" part="surface">
          <header id="header" part="header" ?hidden=${!this._hasHeader}>
            <slot name="header" @slotchange=${this.#onHeaderSlotChange}></slot>
          </header>
          <div class="body" part="body"><slot></slot></div>
          <footer part="footer" ?hidden=${!this._hasFooter}>
            <slot name="footer" @slotchange=${this.#onFooterSlotChange}></slot>
          </footer>
        </div>
      </dialog>
    `;
  }
}

if (!customElements.get('il-dialog')) {
  customElements.define('il-dialog', DsDialog);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-dialog': DsDialog;
  }
}
