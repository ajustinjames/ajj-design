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
        gap: var(--il-alias-space-1, 4px);
        --_il-slider-track-h: var(--il-slider-track-height, 3px);
        --_il-slider-thumb-w: var(--il-slider-thumb-width, 10px);
        --_il-slider-thumb-h: var(--il-slider-thumb-height, 16px);
      }

      :host([size='sm']) {
        --_il-slider-track-h: 2px;
        --_il-slider-thumb-w: 8px;
        --_il-slider-thumb-h: 14px;
      }

      :host([disabled]) {
        pointer-events: none;
        opacity: var(--il-slider-disabled-opacity, var(--il-alias-action-disabled-opacity, 0.45));
        cursor: not-allowed;
      }

      .header {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: var(--il-alias-space-2, 8px);
      }

      ::slotted([slot='label']) {
        font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
        font-size: var(--il-alias-font-size-label, 1rem);
        font-weight: var(--il-alias-type-overline-weight, 600);
        font-variant-caps: var(--il-alias-font-feature-small-caps, all-small-caps);
        letter-spacing: var(--il-alias-tracking-wide, 0.06em);
        color: var(--il-alias-text-muted, #5E574C);
      }

      ::slotted([slot='value']) {
        font-family: var(--il-alias-font-text, 'Source Serif 4', Georgia, serif);
        font-size: var(--il-alias-type-caption-size, 0.875rem);
        font-variant-numeric: var(--il-alias-font-feature-figures-data, lining-nums tabular-nums);
        color: var(--il-alias-text-main, #1C1A17);
      }

      .control {
        position: relative;
        display: flex;
        align-items: center;
        min-block-size: calc(var(--_il-slider-thumb-h) + 8px);
      }

      :host([show-ticks]) .control {
        padding-block-end: 8px;
      }

      .track {
        position: relative;
        inline-size: 100%;
        block-size: var(--_il-slider-track-h);
        background: var(--il-slider-track, var(--il-alias-rule-color-strong, #7D7567));
        border-radius: 0;
        box-shadow: none;
        pointer-events: none;
      }

      .fill {
        position: absolute;
        inset-block: 0;
        inset-inline-start: 0;
        inline-size: calc(8px + (100% - 16px) * var(--_r, 0));
        background: var(--il-slider-fill, var(--il-alias-rule-color-ink, #1C1A17));
        border-radius: 0;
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
        inline-size: 1px;
        block-size: 4px;
        background: var(--il-alias-rule-color-strong, #7D7567);
      }

      /* Square ink marker (0px radius, zero shadow) to honor Inkline constraints. */
      .thumb {
        position: absolute;
        inset-inline-start: calc(8px + (100% - 16px) * var(--_r, 0) - var(--_il-slider-thumb-w) / 2);
        inline-size: var(--_il-slider-thumb-w);
        block-size: var(--_il-slider-thumb-h);
        background: var(--il-slider-thumb-bg, var(--il-alias-text-accent, #8C1C2B));
        border: var(--il-alias-border-hairline, 1px) solid var(--il-slider-thumb-border, var(--il-alias-rule-color-ink, #1C1A17));
        border-radius: 0;
        box-shadow: none;
        box-sizing: border-box;
        pointer-events: none;
        transition:
          background-color var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1)),
          border-color     var(--il-alias-transition-quick, 120ms cubic-bezier(0.2, 0, 0, 1));
      }

      :host(:focus-within) .thumb {
        outline: var(--il-alias-focus-width, 2px) solid var(--il-alias-focus-color, #8C1C2B);
        outline-offset: var(--il-alias-focus-offset, 2px);
      }

      ::slotted(input[type='range']) {
        position: absolute;
        inset: 0;
        inline-size: 100%;
        block-size: 100%;
        margin: 0;
        opacity: 0;
        border-radius: 0;
        box-shadow: none;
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
        console.warn('<il-slider>: `disabled` set on shell but slotted <input type="range"> missing `disabled`. Keep them in sync.');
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
        console.warn(`<il-slider>: show-ticks suppressed (${count} exceeds max ${MAX_TICKS}). Use a larger step.`);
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

if (!customElements.get('il-slider')) {
  customElements.define('il-slider', DsSlider);
}

declare global {
  interface HTMLElementTagNameMap {
    'il-slider': DsSlider;
  }
}
