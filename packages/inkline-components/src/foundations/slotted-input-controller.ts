import type { ReactiveController, ReactiveControllerHost } from 'lit';

export interface SlottedInputOptions {
  /** Selector for the slotted native input, e.g. `input[type="checkbox"]`. */
  selector: string;
  /** Copy state from the native input onto the host. */
  sync: (input: HTMLInputElement) => void;
}

/**
 * Keeps a visual-shell host in step with the native input slotted into it.
 * Re-reads the input on `change`, on slot changes (inputs added or replaced
 * after connect), and after a form `reset`, which restores values without
 * firing `change`. Call `sync` from the host's `slotchange` handler.
 *
 * Both events are observed at the host's root node in the capture phase:
 * - `change` on any input in the tree, because selecting one radio unchecks
 *   the rest of its group without firing `change` on them. Capturing means
 *   the host is already in sync when `change` handlers on the host or its
 *   form run.
 * - `reset`, so a form handler that stops its propagation can't hide it.
 *
 * Internal: not exported from the package.
 */
export class SlottedInputController implements ReactiveController {
  #host: ReactiveControllerHost & HTMLElement;
  #opts: SlottedInputOptions;
  #root: Node | null = null;
  #resetTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(host: ReactiveControllerHost & HTMLElement, opts: SlottedInputOptions) {
    this.#host = host;
    this.#opts = opts;
    host.addController(this);
  }

  sync = (): void => {
    const input = this.#host.querySelector<HTMLInputElement>(this.#opts.selector);
    if (input) this.#opts.sync(input);
  };

  // `reset` fires before the form restores its controls, so read them on the
  // next task, once the reset has finished.
  #onReset = (): void => {
    clearTimeout(this.#resetTimer);
    this.#resetTimer = setTimeout(this.sync);
  };

  hostConnected(): void {
    this.#root = this.#host.getRootNode();
    this.#root.addEventListener('change', this.sync, { capture: true });
    this.#root.addEventListener('reset', this.#onReset, { capture: true });
    this.sync();
  }

  hostDisconnected(): void {
    this.#root?.removeEventListener('change', this.sync, { capture: true });
    this.#root?.removeEventListener('reset', this.#onReset, { capture: true });
    this.#root = null;
    clearTimeout(this.#resetTimer);
  }
}
