import { LitElement, html, css, nothing, type PropertyDeclarations } from 'lit';
import { reducedMotionTransitions } from '../foundations/shared-styles.js';
import { SlottedInputController } from '../foundations/slotted-input-controller.js';

declare global {
  // eslint-disable-next-line no-var
  var __DEV__: boolean | undefined;
}

const MAX_TICKS = 41;

export class DsSlider extends LitElement {
  static styles = [
    reducedMotionTransitions,
    css`
      :host {
        display: flex;
        flex-direction: column;
        gap: var(--gl-alias-space-1, 4px);
        --_gl-slider-track-h: var(--gl-slider-track-height, 6px);
        --_gl-slider-thumb-w: var(--gl-slider-thumb-width, 20px);
        --_gl-slider-thumb-h: var(--gl-slider-thumb-height, 20px);
      }

      :host([size='sm']) {
        --_gl-slider-track-h: 4px;
        --_gl-slider-thumb-w: 16px;
        --_gl-slider-thumb-h: 16px;
      }

      :host([disabled]) {
        pointer-events: none;
        opacity: var(--gl-slider-disabled-opacity, var(--gl-alias-action-disabled-opacity, 0.4));
        cursor: not-allowed;
      }

      .header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--gl-alias-space-2, 8px);
      }

      ::slotted([slot='label']) {
        font-family: var(--gl-alias-font-ui, -apple-system, BlinkMacSystemFont, 'SF Pro Text', Inter, system-ui, sans-serif);
        font-size: var(--gl-alias-font-size-footnote, 13px);
        font-weight: var(--gl-alias-font-weight-medium, 510);
        letter-spacing: -0.01em;
        color: var(--gl-alias-text-main, #1D1D1F);
      }

      ::slotted([slot='value']) {
        font-family: var(--gl-alias-font-technical, 'SF Mono', ui-monospace, 'JetBrains Mono', monospace);
        font-size: var(--gl-alias-font-size-label, 11px);
        font-variant-numeric: tabular-nums;
        color: var(--gl-alias-text-muted, rgba(60, 60, 67, 0.6));
      }

      .control {
        position: relative;
        display: flex;
        align-items: center;
        min-block-size: calc(var(--_gl-slider-thumb-h) + 8px);
      }

      :host([show-ticks]) .control {
        padding-block-end: 8px;
      }

      .track {
        position: relative;
        inline-size: 100%;
        block-size: var(--_gl-slider-track-h);
        background: var(--gl-slider-track, var(--gl-alias-surface-bg, rgba(255, 255, 255, 0.55)));
        border: 1px solid var(--gl-slider-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        border-radius: var(--gl-alias-radius-full, 999px);
        -webkit-backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
        backdrop-filter: var(--gl-alias-vibrancy-sm, blur(8px) saturate(160%));
        box-shadow: var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
        pointer-events: none;
        box-sizing: border-box;
      }

      .fill {
        position: absolute;
        inset-block: -1px;
        inset-inline-start: -1px;
        inline-size: calc(8px + (100% - 16px) * var(--_r, 0));
        background: var(--gl-slider-fill, var(--gl-global-color-accent, #0A84FF));
        border-radius: var(--gl-alias-radius-full, 999px);
        pointer-events: none;
      }

      .ticks {
        position: absolute;
        inset-block-start: calc(100% + 4px);
        inset-inline: 0;
        padding-inline: 8px;
        display: flex;
        justify-content: space-between;
        pointer-events: none;
      }

      .tick {
        inline-size: 2px;
        block-size: 4px;
        border-radius: var(--gl-alias-radius-full, 999px);
        background: var(--gl-alias-text-muted, rgba(60, 60, 67, 0.6));
      }

      /* Avoid backdrop-filter on moving thumb so drag stays compositor-cheap. */
      .thumb {
        position: absolute;
        inset-inline-start: calc(8px + (100% - 16px) * var(--_r, 0) - var(--_gl-slider-thumb-w) / 2);
        inline-size: var(--_gl-slider-thumb-w);
        block-size: var(--_gl-slider-thumb-h);
        background: var(--gl-slider-thumb-bg, rgba(255, 255, 255, 0.92));
        border: 1px solid var(--gl-slider-thumb-border, var(--gl-alias-surface-border, rgba(255, 255, 255, 0.35)));
        border-radius: var(--gl-alias-radius-full, 999px);
        box-shadow:
          var(--gl-slider-thumb-shadow, var(--gl-alias-shadow-1, 0 8px 32px rgba(0, 0, 0, 0.12))),
          var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
        box-sizing: border-box;
        pointer-events: none;
        transition:
          transform  var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1)),
          box-shadow var(--gl-alias-transition-snappy, 150ms cubic-bezier(0.32, 0.72, 0, 1));
      }

      :host(:focus-within) .thumb {
        border-color: var(--gl-global-color-accent, #0A84FF);
        box-shadow:
          var(--gl-alias-shadow-accent, 0 0 0 4px rgba(10, 132, 255, 0.35)),
          var(--gl-alias-shadow-inset, inset 0 1px 0 rgba(255, 255, 255, 0.6));
      }

      ::slotted(input[type='range']) {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        margin: 0;
        opacity: 0;
        cursor: pointer;
      }
    `,
  ];

  static properties: PropertyDeclarations = {
    size: { type: String, reflect: true },
    disabled: { type: Boolean, reflect: true },
    showTicks: { type: Boolean, reflect: true, attribute: 'show-ticks' },
    _ratio: { state: true },
    _tickCount: { state: true },
  };

  declare size: 'sm' | 'md';
  declare disabled: boolean;
  declare showTicks: boolean;
  private declare _ratio: number;
  private declare _tickCount: number;

  constructor() {
    super();
    this.size = 'md';
    this.disabled = false;
    this.showTicks = false;
    this._ratio = 0;
    this._tickCount = 0;
  }

  #input = new SlottedInputController(this, {
    selector: 'input[type="range"]',
    scope: 'host',
    events: ['input', 'change'],
    observeAttributes: ['min', 'max', 'step', 'value', 'disabled'],
    sync: (input) => {
      const rawMin = input.min === '' ? 0 : Number(input.min);
      const rawMax = input.max === '' ? 100 : Number(input.max);
      const min = Number.isFinite(rawMin) ? rawMin : 0;
      const max = Number.isFinite(rawMax) ? rawMax : 100;
      const val = Number.isFinite(input.valueAsNumber) ? input.valueAsNumber : min;
      const ratio = max <= min ? 0 : (val - min) / (max - min);
      this._ratio = Math.min(1, Math.max(0, ratio));

      if (this.showTicks) {
        this._tickCount = this.#computeTicks(min, max, input.step);
      } else {
        this._tickCount = 0;
      }

      if (globalThis.__DEV__ !== false && this.disabled && !input.matches(':disabled')) {
        console.warn('<gl-slider>: `disabled` set on shell but slotted <input type="range"> missing `disabled`. Keep them in sync.');
      }
    },
  });

  /** Re-sync visual track/thumb state after a programmatic `input.value = ...` write. */
  sync(): void {
    this.#input.sync();
  }

  #computeTicks(min: number, max: number, stepAttr: string): number {
    if (stepAttr === 'any' || max <= min) return 0;
    const step = stepAttr === '' ? 1 : Number(stepAttr);
    if (!Number.isFinite(step) || step <= 0) return 0;
    const count = Math.floor((max - min) / step) + 1;
    if (count > MAX_TICKS) {
      if (globalThis.__DEV__ !== false) {
        console.warn(`<gl-slider>: show-ticks suppressed (${count} exceeds max ${MAX_TICKS}). Use a larger step.`);
      }
      return 0;
    }
    return count;
  }

  willUpdate(changed: Map<string, unknown>): void {
    if (this.hasUpdated && (changed.has('showTicks') || changed.has('disabled'))) {
      this.#input.sync();
    }
  }

  render() {
    const ticks =
      this.showTicks && this._tickCount > 1
        ? html`<div class="ticks" part="ticks" aria-hidden="true">${Array.from({ length: this._tickCount }, () => html`<span class="tick"></span>`)}</div>`
        : nothing;

    return html`
      <div class="header">
        <slot name="label"></slot>
        <slot name="value"></slot>
      </div>
      <div class="control" part="control" style="--_r:${this._ratio}">
        <div class="track" part="track" aria-hidden="true">
          <div class="fill" part="fill"></div>
          ${ticks}
        </div>
        <div class="thumb" part="thumb" aria-hidden="true"></div>
        <slot @slotchange=${this.#input.sync}></slot>
      </div>
    `;
  }
}

if (!customElements.get('gl-slider')) {
  customElements.define('gl-slider', DsSlider);
}

declare global {
  interface HTMLElementTagNameMap {
    'gl-slider': DsSlider;
  }
}
