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
        gap: var(--hl-alias-space-1, 4px);
        --_hl-slider-track-h: var(--hl-slider-track-height, 6px);
        --_hl-slider-thumb-w: var(--hl-slider-thumb-width, 14px);
        --_hl-slider-thumb-h: var(--hl-slider-thumb-height, 18px);
      }

      :host([size='sm']) {
        --_hl-slider-track-h: 4px;
        --_hl-slider-thumb-w: 12px;
        --_hl-slider-thumb-h: 14px;
      }

      :host([disabled]) {
        pointer-events: none;
        opacity: var(--hl-slider-disabled-opacity, var(--hl-alias-action-disabled-opacity, 0.4));
        cursor: not-allowed;
      }

      .header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--hl-alias-space-2, 8px);
      }

      ::slotted([slot='label']) {
        font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
        font-size: var(--hl-alias-font-size-label, 11px);
        letter-spacing: var(--hl-alias-tracking-wide, 0.05em);
        text-transform: uppercase;
        color: var(--hl-alias-text-muted, #666666);
      }

      ::slotted([slot='value']) {
        font-family: var(--hl-alias-font-technical, 'JetBrains Mono', monospace);
        font-size: var(--hl-alias-font-size-label, 11px);
        font-variant-numeric: tabular-nums;
        color: var(--hl-alias-text-main, #1A1A1A);
      }

      .control {
        position: relative;
        display: flex;
        align-items: center;
        min-block-size: calc(var(--_hl-slider-thumb-h) + 8px);
      }

      :host([show-ticks]) .control {
        padding-block-end: 8px;
      }

      .track {
        position: relative;
        inline-size: 100%;
        block-size: var(--_hl-slider-track-h);
        background: var(--hl-slider-track, var(--hl-alias-surface-bg-alt, #F0F0EC));
        border: 1px solid var(--hl-slider-border, var(--hl-alias-surface-border, #1A1A1A));
        border-radius: 0;
        pointer-events: none;
        box-sizing: border-box;
      }

      .fill {
        position: absolute;
        inset-block: 0;
        inset-inline-start: 0;
        inline-size: calc(8px + (100% - 16px) * var(--_r, 0));
        background: var(--hl-slider-fill, var(--hl-global-color-accent, #FF4F00));
        pointer-events: none;
      }

      .ticks {
        position: absolute;
        inset-block-start: calc(100% + 3px);
        inset-inline: 0;
        padding-inline: 8px;
        display: flex;
        justify-content: space-between;
        pointer-events: none;
      }

      .tick {
        inline-size: 1px;
        block-size: 4px;
        background: var(--hl-alias-surface-border, #1A1A1A);
      }

      .thumb {
        position: absolute;
        inset-inline-start: calc(8px + (100% - 16px) * var(--_r, 0) - var(--_hl-slider-thumb-w) / 2);
        inline-size: var(--_hl-slider-thumb-w);
        block-size: var(--_hl-slider-thumb-h);
        background: var(--hl-slider-thumb-bg, var(--hl-global-color-accent, #FF4F00));
        border: 1px solid var(--hl-slider-thumb-border, var(--hl-alias-surface-border, #1A1A1A));
        border-radius: 0;
        box-shadow: var(--hl-slider-thumb-shadow, var(--hl-alias-shadow-1, 2px 2px 0px #000000));
        box-sizing: border-box;
        pointer-events: none;
        transition: box-shadow var(--hl-alias-transition-snappy, 100ms linear);
      }

      :host(:focus-within) .thumb {
        outline: 2px solid var(--hl-global-color-accent, #FF4F00);
        outline-offset: 2px;
        box-shadow: var(--hl-alias-shadow-2, 4px 4px 0px #000000);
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
        console.warn('<hl-slider>: `disabled` set on shell but slotted <input type="range"> missing `disabled`. Keep them in sync.');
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
        console.warn(`<hl-slider>: show-ticks suppressed (${count} exceeds max ${MAX_TICKS}). Use a larger step.`);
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

if (!customElements.get('hl-slider')) {
  customElements.define('hl-slider', DsSlider);
}

declare global {
  interface HTMLElementTagNameMap {
    'hl-slider': DsSlider;
  }
}
