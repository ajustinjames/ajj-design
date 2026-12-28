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
        padding: var(--hl-popover-padding, 12px);
        border: 1px solid var(--hl-popover-border, var(--hl-alias-surface-border, #1A1A1A));
        border-radius: 0;
        background: var(--hl-popover-bg, var(--hl-alias-surface-bg, #FFFFFF));
        color: var(--hl-popover-color, var(--hl-alias-text-main, #1A1A1A));
        box-shadow: var(--hl-popover-shadow, var(--hl-alias-shadow-2, 4px 4px 0px #000000));
        font-family: var(--hl-popover-font, var(--hl-alias-font-ui, 'Inter', system-ui, sans-serif));
        font-size: 14px;
        overflow: auto;
        margin-block: var(--hl-popover-offset, 4px);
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
        padding: var(--hl-popover-menu-padding, 4px 0);
        min-inline-size: var(--hl-popover-menu-min-width, 11rem);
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
        font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
        font-size: 12px;
        letter-spacing: var(--hl-alias-tracking-wide, 0.05em);
        text-transform: uppercase;
        color: inherit;
        background: transparent;
        border: 0;
        border-radius: 0;
        padding: 8px 12px;
        text-decoration: none;
        cursor: pointer;
        transition: background-color var(--hl-alias-transition-snappy, 100ms linear);
      }

      ::slotted(:is(button, a, [role^='menuitem']):is(:hover, :focus-visible)) {
        background: var(--hl-popover-item-hover-bg, var(--hl-alias-surface-bg-alt, #F0F0EC));
        outline: none;
      }

      ::slotted(:is(button, a, [role^='menuitem']):focus-visible) {
        box-shadow: inset 3px 0 0 var(--hl-global-color-accent, #FF4F00);
      }

      ::slotted([aria-disabled='true']),
      ::slotted(:disabled) {
        opacity: var(--hl-alias-action-disabled-opacity, 0.4);
        pointer-events: none;
      }

      ::slotted(hr) {
        border: 0;
        border-block-start: 1px solid var(--hl-alias-surface-border, #1A1A1A);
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
    const offset = 4;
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

if (!customElements.get('hl-popover')) {
  customElements.define('hl-popover', DsPopover);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-popover': DsPopover;
  }
}
