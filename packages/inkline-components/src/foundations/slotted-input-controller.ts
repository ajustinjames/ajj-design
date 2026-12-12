import type { ReactiveController, ReactiveControllerHost } from 'lit';

export interface SlottedInputOptions {
  /** Selector for the slotted native input, e.g. `input[type="checkbox"]`. */
  selector: string;
  /**
   * Where to observe input events. `host` sees only the slotted input's own
   * events. `root` sees every input in the tree, which radios need: selecting
   * one radio unchecks the rest of its group without firing `change` on them.
   * Use `root` only when peers matter, since every control listening there
   * runs on every event in the tree.
   */
  scope: 'host' | 'root';
  /** Event types to observe (defaults to `['change']`). */
  events?: readonly string[];
  /** Optional attribute names on the slotted input to observe via MutationObserver. */
  observeAttributes?: readonly string[];
  /** Copy state from the native input onto the host. */
  sync: (input: HTMLInputElement) => void;
}

/**
 * Keeps a visual-shell host in step with the native input slotted into it.
 * Re-reads the input on configured events, on slot changes (inputs added or
 * replaced after connect), after a form `reset`, and optionally when
 * declarative attributes mutate. Call `sync` from the host's `slotchange` handler.
 *
 * Internal: not exported from the package.
 */
export class SlottedInputController implements ReactiveController {
  #host: ReactiveControllerHost & HTMLElement;
  #opts: SlottedInputOptions;
  #root: Node | null = null;
  #eventTarget: EventTarget | null = null;
  #observedInput: HTMLInputElement | null = null;
  #observer: MutationObserver | null = null;
  #resetTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(host: ReactiveControllerHost & HTMLElement, opts: SlottedInputOptions) {
    this.#host = host;
    this.#opts = opts;
    host.addController(this);
  }

  get #events(): readonly string[] {
    return this.#opts.events ?? ['change'];
  }

  #bindObserver(input: HTMLInputElement | null): void {
    if (!this.#opts.observeAttributes?.length) return;
    if (this.#observedInput === input) return;
    this.#observer?.disconnect();
    this.#observedInput = input;
    if (!input) return;
    if (!this.#observer) {
      this.#observer = new MutationObserver(() => this.sync());
    }
    this.#observer.observe(input, {
      attributes: true,
      attributeFilter: [...this.#opts.observeAttributes],
    });
  }

  sync = (): void => {
    const input = this.#host.querySelector<HTMLInputElement>(this.#opts.selector);
    this.#bindObserver(input);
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
    this.#eventTarget = this.#opts.scope === 'root' ? this.#root : this.#host;
    for (const type of this.#events) {
      this.#eventTarget.addEventListener(type, this.sync, { capture: true });
    }
    this.#root.addEventListener('reset', this.#onReset, { capture: true });
    this.sync();
  }

  hostDisconnected(): void {
    if (this.#eventTarget) {
      for (const type of this.#events) {
        this.#eventTarget.removeEventListener(type, this.sync, { capture: true });
      }
      this.#eventTarget = null;
    }
    this.#root?.removeEventListener('reset', this.#onReset, { capture: true });
    this.#root = null;
    this.#observer?.disconnect();
    this.#observedInput = null;
    clearTimeout(this.#resetTimer);
  }
}
