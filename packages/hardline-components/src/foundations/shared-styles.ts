import { css } from 'lit';

/**
 * Disables CSS transitions when the user prefers reduced motion.
 * Intentionally leaves `animation` untouched so progress/spinner indicators
 * can define their own reduced-motion behavior.
 *
 * Internal: not exported from the package barrel or exports map.
 */
export const reducedMotionTransitions = css`
  @media (prefers-reduced-motion: reduce) {
    :host,
    *,
    *::before,
    *::after,
    ::slotted(*) {
      transition: none !important;
    }
  }
`;

/**
 * Shared layout and slotted native-input hiding for choice controls
 * (checkbox, radio, toggle). Components keep their own disabled-opacity tokens
 * and explicit native input hit-target dimensions.
 *
 * Internal: not exported from the package barrel or exports map.
 */
export const choiceControl = css`
  :host {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    position: relative;
    cursor: pointer;
  }
  :host([disabled]) {
    pointer-events: none;
    cursor: not-allowed;
  }
  ::slotted(input:is([type='checkbox'], [type='radio'])) {
    opacity: 0;
    position: absolute;
    inset: 0;
    margin: 0;
    cursor: pointer;
  }
`;
