export interface RovingFocusOptions {
  orientation: 'horizontal' | 'vertical';
  getItems: () => HTMLElement[];
  rtl?: boolean;
}

/**
 * Handles Arrow / Home / End focus movement across a list of enabled focusable
 * items without mutating consumer selection attributes (`aria-selected`, etc.).
 *
 * Internal: not exported from the package barrel or exports map.
 */
export function handleRovingFocusKeydown(e: KeyboardEvent, opts: RovingFocusOptions): boolean {
  const isHoriz = opts.orientation === 'horizontal';
  const prevKey = isHoriz ? (opts.rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp';
  const nextKey = isHoriz ? (opts.rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';

  if (e.key !== prevKey && e.key !== nextKey && e.key !== 'Home' && e.key !== 'End') {
    return false;
  }

  const items = opts
    .getItems()
    .filter((el) => !el.hasAttribute('disabled') && el.getAttribute('aria-disabled') !== 'true' && !el.hidden);
  if (items.length === 0) return false;

  const active = (e.target instanceof HTMLElement ? e.target : null);
  const currentIdx = active ? items.findIndex((item) => item === active || item.contains(active)) : -1;

  let nextIdx: number;
  if (e.key === 'Home') {
    nextIdx = 0;
  } else if (e.key === 'End') {
    nextIdx = items.length - 1;
  } else if (e.key === nextKey) {
    nextIdx = currentIdx < 0 ? 0 : (currentIdx + 1) % items.length;
  } else {
    nextIdx = currentIdx <= 0 ? items.length - 1 : currentIdx - 1;
  }

  e.preventDefault();
  items[nextIdx].focus();
  return true;
}
