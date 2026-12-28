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
        --_gl-dialog-w: var(--gl-dialog-width-md, 32rem);
      }

      :host([size='sm']) { --_gl-dialog-w: var(--gl-dialog-width-sm, 24rem); }
      :host([size='md']) { --_gl-dialog-w: var(--gl-dialog-width-md, 32rem); }
      :host([size='lg']) { --_gl-dialog-w: var(--gl-dialog-width-lg, 46rem); }

      [hidden] {
        display: none !important;
      }

      dialog {
        margin: auto;
        padding: 0;
        border: 1px solid var(--gl-dialog-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        border-radius: var(--gl-dialog-radius, var(--gl-alias-radius-lg, 24px));
        background: var(--gl-dialog-bg, var(--gl-alias-surface-bg-strong, rgba(255, 255, 255, 0.72)));
        color: var(--gl-dialog-color, var(--gl-alias-text-main, #1D1D1F));
        -webkit-backdrop-filter: var(--gl-alias-vibrancy-strong, blur(40px) saturate(200%));
        backdrop-filter: var(--gl-alias-vibrancy-strong, blur(40px) saturate(200%));
        box-shadow:
          var(--gl-dialog-shadow, var(--gl-alias-shadow-3, 0 24px 64px rgba(0, 0, 0, 0.24))),
          var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
        inline-size: min(var(--_gl-dialog-w), calc(100vw - 2 * var(--gl-dialog-gutter, 16px)));
        max-inline-size: none;
        max-block-size: calc(100dvh - 2 * var(--gl-dialog-gutter, 16px));
        font-family: var(--gl-dialog-font, var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif));
        overflow: hidden;
        opacity: 1;
        transform: scale(1);
        transition:
          opacity   var(--gl-alias-transition-smooth, 250ms cubic-bezier(0.32, 0.72, 0, 1)),
          transform var(--gl-alias-transition-smooth, 250ms cubic-bezier(0.32, 0.72, 0, 1)),
          overlay   var(--gl-alias-transition-smooth, 250ms cubic-bezier(0.32, 0.72, 0, 1)) allow-discrete,
          display   var(--gl-alias-transition-smooth, 250ms cubic-bezier(0.32, 0.72, 0, 1)) allow-discrete;
      }

      @starting-style {
        dialog[open] {
          opacity: 0;
          transform: scale(0.96);
        }
      }

      /* Dim only — avoid stacking a second backdrop-filter on ::backdrop. */
      dialog::backdrop {
        background: var(--gl-dialog-backdrop, rgb(0 0 0 / 0.36));
        opacity: 1;
        transition:
          opacity var(--gl-alias-transition-smooth, 250ms cubic-bezier(0.32, 0.72, 0, 1)),
          overlay var(--gl-alias-transition-smooth, 250ms cubic-bezier(0.32, 0.72, 0, 1)) allow-discrete,
          display var(--gl-alias-transition-smooth, 250ms cubic-bezier(0.32, 0.72, 0, 1)) allow-discrete;
      }

      @starting-style {
        dialog[open]::backdrop {
          opacity: 0;
        }
      }

      .surface {
        display: flex;
        flex-direction: column;
        max-block-size: calc(100dvh - 2 * var(--gl-dialog-gutter, 16px));
      }

      header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--gl-alias-space-2, 8px);
        padding: var(--gl-dialog-header-padding, 16px 20px 12px);
        border-bottom: 1px solid var(--gl-dialog-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        font-size: var(--gl-dialog-header-size, 16px);
        font-weight: var(--gl-alias-font-weight-bold, 600);
        letter-spacing: -0.01em;
        flex-shrink: 0;
      }

      .body {
        padding: var(--gl-dialog-body-padding, 16px 20px);
        overflow: auto;
        font-size: 14px;
        line-height: 1.5;
        flex: 1 1 auto;
      }

      footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: var(--gl-alias-space-2, 8px);
        padding: var(--gl-dialog-footer-padding, 12px 20px 16px);
        border-top: 1px solid var(--gl-dialog-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        flex-shrink: 0;
      }

      @media (prefers-reduced-motion: reduce) {
        dialog,
        dialog::backdrop {
          transition: none;
          transform: none;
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
      console.warn('<gl-dialog>: provide slot="header", a `label`, or an `aria-label` attribute for an accessible dialog name.');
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
    if (form.closest('gl-dialog') !== this) return;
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

if (!customElements.get('gl-dialog')) {
  customElements.define('gl-dialog', DsDialog);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-dialog': DsDialog;
  }
}
