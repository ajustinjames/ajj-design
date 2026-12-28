import { LitElement, html, css, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';
import { handleRovingFocusKeydown } from '../foundations/roving-focus.js';

let anchorUid = 0;

export class DsPopover extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        margin: 0;
        inset: auto;
        padding: var(--gl-popover-padding, 12px);
        border: 1px solid var(--gl-popover-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        border-radius: var(--gl-popover-radius, var(--gl-alias-radius-md, 16px));
        background: var(--gl-popover-bg, var(--gl-alias-surface-bg-strong, rgba(255, 255, 255, 0.72)));
        color: var(--gl-popover-color, var(--gl-alias-text-main, #1D1D1F));
        -webkit-backdrop-filter: var(--gl-alias-vibrancy-strong, blur(40px) saturate(200%));
        backdrop-filter: var(--gl-alias-vibrancy-strong, blur(40px) saturate(200%));
        box-shadow:
          var(--gl-popover-shadow, var(--gl-alias-shadow-2, 0 16px 48px rgba(0, 0, 0, 0.18))),
          var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
        font-family: var(--gl-popover-font, var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif));
        font-size: 14px;
        letter-spacing: -0.01em;
        overflow: auto;
        margin-block: var(--gl-popover-offset, 6px);
        position-area: block-end span-inline-end;
        position-try-fallbacks: flip-block;
      }

      :host([placement='bottom-start']) { position-area: block-end span-inline-end; }
      :host([placement='bottom-end'])   { position-area: block-end span-inline-start; }
      :host([placement='top-start'])    { position-area: block-start span-inline-end; }
      :host([placement='top-end'])      { position-area: block-start span-inline-start; }

      :host(:popover-open) {
        display: block;
      }

      :host([variant='menu']:popover-open) {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: var(--gl-popover-menu-padding, 6px);
        min-inline-size: var(--gl-popover-menu-min-width, 12rem);
      }

      :host([data-fallback-pos]:popover-open) {
        position: fixed;
        margin: 0;
        top: var(--_y, 0px);
        left: var(--_x, 0px);
      }

      ::slotted(:is(button, a, [role^='menuitem'])) {
        appearance: none;
        display: block;
        inline-size: 100%;
        box-sizing: border-box;
        text-align: start;
        font-family: inherit;
        font-size: 14px;
        font-weight: var(--gl-alias-font-weight-medium, 510);
        color: inherit;
        background: transparent;
        border: 0;
        border-radius: var(--gl-alias-radius-sm, 10px);
        padding: 8px 12px;
        text-decoration: none;
        cursor: pointer;
        transition:
          background-color var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
          box-shadow       var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1));
      }

      ::slotted(:is(button, a, [role^='menuitem']):is(:hover, :focus-visible)) {
        background: var(--gl-popover-item-hover-bg, var(--gl-alias-surface-bg-alt, rgba(255, 255, 255, 0.40)));
        outline: none;
      }

      ::slotted(:is(button, a, [role^='menuitem']):focus-visible) {
        box-shadow: var(--gl-alias-shadow-accent, 0 0 0 4px rgba(10, 132, 255, 0.35));
      }

      ::slotted([aria-disabled='true']),
      ::slotted(:disabled) {
        opacity: var(--gl-alias-action-disabled-opacity, 0.4);
        pointer-events: none;
      }

      ::slotted(hr) {
        border: 0;
        border-block-start: 1px solid var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35));
        margin-block: 4px;
        inline-size: 100%;
      }
    `,
  ];

  static properties: PropertyDeclarations = {
    placement: { type: String, reflect: true },
    variant: { type: String, reflect: true },
    for: { type: String, reflect: true },
  };

  declare placement: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  declare variant: 'panel' | 'menu';
  declare for?: string;

  #ac: AbortController | null = null;
  #raf = 0;
  #anchor: HTMLElement | null = null;
  #cssAnchoredEl: HTMLElement | null = null;
  #ownAnchorName = false;

  constructor() {
    super();
    this.placement = 'bottom-start';
    this.variant = 'panel';
  }

  #resolveAnchor(source?: Element | null): HTMLElement | null {
    const root = this.getRootNode() as Document | ShadowRoot;
    if (this.for) {
      return root.getElementById?.(this.for) ?? document.getElementById(this.for);
    }
    if (source instanceof HTMLElement) return source;
    if (this.id) {
      const escaped = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(this.id) : this.id;
      return root.querySelector<HTMLElement>(`[popovertarget="${escaped}"]`);
    }
    return null;
  }

  #clearCssAnchor(): void {
    if (this.#cssAnchoredEl && this.#ownAnchorName) {
      this.#cssAnchoredEl.style.removeProperty('anchor-name');
    }
    this.#cssAnchoredEl = null;
    this.#ownAnchorName = false;
    this.style.removeProperty('position-anchor');
  }

  #applyCssAnchor(source?: Element | null): void {
    this.#clearCssAnchor();
    if (source instanceof HTMLElement && !this.for) return;
    const anchor = this.#resolveAnchor(source);
    if (!anchor || anchor === source) return;
    const existing = getComputedStyle(anchor).getPropertyValue('anchor-name').trim();
    if (existing && existing !== 'none') {
      this.#cssAnchoredEl = anchor;
      this.#ownAnchorName = false;
      this.style.setProperty('position-anchor', existing.split(',')[0].trim());
    } else {
      const name = `--ds-pop-${++anchorUid}`;
      anchor.style.setProperty('anchor-name', name);
      this.#cssAnchoredEl = anchor;
      this.#ownAnchorName = true;
      this.style.setProperty('position-anchor', name);
    }
  }

  #reposition = (): void => {
    if (!this.#anchor) return;
    const a = this.#anchor.getBoundingClientRect();
    const p = this.getBoundingClientRect();
    const offset = 6;
    let x = a.left;
    let y = a.bottom + offset;

    if (this.placement === 'bottom-end' || this.placement === 'top-end') {
      x = a.right - p.width;
    }
    if (this.placement === 'top-start' || this.placement === 'top-end') {
      y = a.top - p.height - offset;
    }
    if (y + p.height > window.innerHeight && a.top - p.height - offset >= 0) {
      y = a.top - p.height - offset;
    } else if (y < 0 && a.bottom + offset + p.height <= window.innerHeight) {
      y = a.bottom + offset;
    }

    this.style.setProperty('--_x', `${Math.max(4, Math.round(x))}px`);
    this.style.setProperty('--_y', `${Math.max(4, Math.round(y))}px`);
  };

  #onViewportChange = (): void => {
    if (this.#raf) return;
    this.#raf = requestAnimationFrame(() => {
      this.#raf = 0;
      this.#reposition();
    });
  };

  #stopFallback(): void {
    this.#ac?.abort();
    this.#ac = null;
    if (this.#raf) {
      cancelAnimationFrame(this.#raf);
      this.#raf = 0;
    }
    this.#anchor = null;
    this.#clearCssAnchor();
    this.removeAttribute('data-fallback-pos');
    this.style.removeProperty('--_x');
    this.style.removeProperty('--_y');
  }

  #getMenuItems = (): HTMLElement[] =>
    Array.from(this.querySelectorAll<HTMLElement>('[role^="menuitem"], button, a')).filter(
      (el) => el.parentElement === this,
    );

  #onKeydown = (e: KeyboardEvent): void => {
    if (this.variant !== 'menu') return;
    handleRovingFocusKeydown(e, {
      orientation: 'vertical',
      getItems: this.#getMenuItems,
    });
  };

  #onToggle = (e: Event): void => {
    const te = e as ToggleEvent & { source?: Element | null };
    if (te.newState === 'open') {
      const supportsAnchor = typeof CSS !== 'undefined' && CSS.supports?.('position-area: block-end');
      if (supportsAnchor) {
        this.#applyCssAnchor(te.source);
      } else {
        this.#anchor = this.#resolveAnchor(te.source);
        if (this.#anchor) {
          this.setAttribute('data-fallback-pos', '');
          this.#reposition();
          if (!this.#ac) {
            this.#ac = new AbortController();
            const { signal } = this.#ac;
            window.addEventListener('scroll', this.#onViewportChange, { capture: true, passive: true, signal });
            window.addEventListener('resize', this.#onViewportChange, { passive: true, signal });
          }
        }
      }
      if (this.variant === 'menu') {
        const items = this.#getMenuItems().filter(
          (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true' && !el.hidden,
        );
        if (items.length > 0 && !this.contains(document.activeElement)) {
          items[0].focus();
        }
      }
    } else {
      this.#stopFallback();
    }
  };

  connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute('popover')) {
      this.setAttribute('popover', 'auto');
    }
    this.addEventListener('toggle', this.#onToggle);
    this.addEventListener('keydown', this.#onKeydown);
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener('toggle', this.#onToggle);
    this.removeEventListener('keydown', this.#onKeydown);
    this.#stopFallback();
  }

  render() {
    return html`<slot></slot>`;
  }
}

if (!customElements.get('gl-popover')) {
  customElements.define('gl-popover', DsPopover);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-popover': DsPopover;
  }
}
