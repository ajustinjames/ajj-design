import type { ReactiveController, ReactiveControllerHost } from 'lit';

export interface SlottedInputOptions {
  /** Selector for the slotted native input, e.g. `input[type="checkbox"]`. */
  selector: string;
  /**
   * Where to listen for `change`. `host` catches the slotted input's own
   * events as they bubble through the host. `root` also catches changes to
   * other inputs in the same tree, which radios need: selecting one radio
   * unchecks the rest of its group without firing `change` on them.
   */
  scope: 'host' | 'root';
  /** Copy state from the native input onto the host. */
  sync: (input: HTMLInputElement) => void;
}

/**
 * Keeps a visual-shell host in step with the native input slotted into it.
 * Re-reads the input on `change`, on slot changes (inputs added or replaced
 * after connect), and after a form `reset`, which restores values without
 * firing `change`. Call `sync` from the host's `slotchange` handler.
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
    const changeTarget = this.#opts.scope === 'root' ? this.#root : this.#host;
    changeTarget.addEventListener('change', this.sync);
    this.#root.addEventListener('reset', this.#onReset);
    this.sync();
  }

  hostDisconnected(): void {
    const changeTarget = this.#opts.scope === 'root' ? this.#root : this.#host;
    changeTarget?.removeEventListener('change', this.sync);
    this.#root?.removeEventListener('reset', this.#onReset);
    this.#root = null;
    clearTimeout(this.#resetTimer);
  }
}
