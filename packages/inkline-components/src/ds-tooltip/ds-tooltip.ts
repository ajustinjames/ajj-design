import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { AriaAssociationController } from '../foundations/aria-association-controller.js';

@customElement('il-tooltip')
export class DsTooltip extends LitElement {
  static styles = css`
    :host { display: contents; }
    [role="tooltip"] {
      display: none;
      position: fixed;
      max-width: var(--il-tooltip-max-width, 32ch);
      background: var(--il-tooltip-bg, var(--il-alias-tooltip-bg, #1C1A17));
      color: var(--il-tooltip-color, var(--il-alias-tooltip-color, #F7F3EA));
      font-family: var(--il-tooltip-font, var(--il-alias-font-text, 'Source Serif 4', Georgia, serif));
      font-size: var(--il-tooltip-font-size, var(--il-alias-type-caption-size, 0.875rem));
      line-height: var(--il-alias-type-caption-line-height, 1.4);
      font-variant-numeric: var(--il-alias-font-feature-figures-text, oldstyle-nums proportional-nums);
      padding: var(--il-alias-space-1, 4px) var(--il-alias-space-2, 8px);
      border-radius: 0;
      box-shadow: none;
      z-index: 1000;
      pointer-events: none;
    }
    /* Fades in; hides at once so it never lingers over content. */
    [role="tooltip"].visible {
      display: block;
      opacity: 1;
      transition: opacity var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
    }
    @starting-style {
      [role="tooltip"].visible { opacity: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      [role="tooltip"].visible { transition: none; }
    }
  `;

  @property({ type: String, reflect: true }) for?: string;
  @property({ type: String, reflect: true }) placement: 'top' | 'bottom' | 'left' | 'right' = 'top';
  @state() private _visible = false;
  @state() private _x = 0;
  @state() private _y = 0;

  #aria = new AriaAssociationController(this, {
    attribute: 'aria-describedby',
    target: () => this.for,
  });

  #anchor: HTMLElement | null = null;
  #onEnter = () => this.#show();
  #onLeave = () => this.#hide();
  #onFocusIn = () => this.#show();
  #onFocusOut = () => this.#hide();
  #onScroll = () => this._visible && this.#reposition();
  #onResize = () => this._visible && this.#reposition();
  #onKeydown = (e: KeyboardEvent) => { if (e.key === 'Escape') this.#hide(); };

  connectedCallback(): void {
    super.connectedCallback();
    this.#attachAnchor();
  }

  disconnectedCallback(): void {
    super.disconnectedCallback();
    this.#detachAnchor();
  }

  updated(changed: Map<string, unknown>): void {
    if (changed.has('for')) {
      this.#detachAnchor();
      this.#attachAnchor();
    }
  }

  #attachAnchor(): void {
    if (!this.for) return;
    const root = this.getRootNode() as Document | ShadowRoot;
    this.#anchor = root.getElementById?.(this.for) ?? document.getElementById(this.for);
    if (!this.#anchor) return;
    this.#anchor.addEventListener('mouseenter', this.#onEnter);
    this.#anchor.addEventListener('mouseleave', this.#onLeave);
    this.#anchor.addEventListener('focusin', this.#onFocusIn);
    this.#anchor.addEventListener('focusout', this.#onFocusOut);
    document.addEventListener('keydown', this.#onKeydown);
    window.addEventListener('scroll', this.#onScroll, { capture: true, passive: true });
    window.addEventListener('resize', this.#onResize, { passive: true });
  }

  #detachAnchor(): void {
    if (!this.#anchor) return;
    this.#anchor.removeEventListener('mouseenter', this.#onEnter);
    this.#anchor.removeEventListener('mouseleave', this.#onLeave);
    this.#anchor.removeEventListener('focusin', this.#onFocusIn);
    this.#anchor.removeEventListener('focusout', this.#onFocusOut);
    document.removeEventListener('keydown', this.#onKeydown);
    window.removeEventListener('scroll', this.#onScroll, { capture: true });
    window.removeEventListener('resize', this.#onResize);
    this.#anchor = null;
  }

  #show(): void {
    this._visible = true;
    this.#reposition();
    void this.updateComplete.then(() => this.#reposition());
  }

  #hide(): void {
    this._visible = false;
  }

  #reposition(): void {
    if (!this.#anchor) return;
    const anchorRect = this.#anchor.getBoundingClientRect();
    const surfaceRect = this.shadowRoot?.querySelector<HTMLElement>('[role="tooltip"]')?.getBoundingClientRect();
    const OFFSET = 8;
    switch (this.placement) {
      case 'bottom':
        this._x = anchorRect.left;
        this._y = anchorRect.bottom + OFFSET;
        break;
      case 'left':
        this._x = anchorRect.left - (surfaceRect?.width ?? 0) - OFFSET;
        this._y = anchorRect.top;
        break;
      case 'right':
        this._x = anchorRect.right + OFFSET;
        this._y = anchorRect.top;
        break;
      default:
        this._x = anchorRect.left;
        this._y = anchorRect.top - (surfaceRect?.height ?? 0) - OFFSET;
        break;
    }
  }

  render() {
    return html`
      <div
        role="tooltip"
        class=${this._visible ? 'visible' : ''}
        style="left:${this._x}px;top:${this._y}px"
      >
        <slot></slot>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap { 'il-tooltip': DsTooltip; }
}
