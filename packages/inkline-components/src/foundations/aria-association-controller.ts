import type { ReactiveController, ReactiveControllerHost } from 'lit';

declare global {
  // eslint-disable-next-line no-var
  var __DEV__: boolean | undefined;
}

export type AriaAssoc =
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-controls'
  | 'aria-errormessage';

export interface AriaAssociationOptions {
  attribute: AriaAssoc;
  target: () => string | undefined;
  also?: Partial<Record<string, string>>;
}

function resolveTarget(host: HTMLElement, id: string): HTMLElement | null {
  let scope: Node = host.getRootNode();
  while (scope) {
    const found = (scope as Document | ShadowRoot).getElementById?.(id);
    if (found) return found;
    if (scope instanceof ShadowRoot) {
      scope = scope.host.getRootNode();
    } else {
      break;
    }
  }
  return document.getElementById(id);
}

// Attributes set through `also` (for example `aria-invalid`) can be shared by
// several controllers on one target. Remember the value each attribute had
// before the first controller set it, and restore it when the last one lets go.
interface SharedAttr {
  previous: string | null;
  owners: Set<AriaAssociationController>;
}
const sharedAttrs = new WeakMap<Element, Map<string, SharedAttr>>();

export class AriaAssociationController implements ReactiveController {
  #host: ReactiveControllerHost & HTMLElement;
  #opts: AriaAssociationOptions;
  #minted = false;
  /** The element this controller last wrote to, and the id token it wrote. */
  #target: HTMLElement | null = null;
  #token: string | null = null;

  constructor(host: ReactiveControllerHost & HTMLElement, opts: AriaAssociationOptions) {
    this.#host = host;
    this.#opts = opts;
    host.addController(this);
  }

  hostConnected(): void {
    if (!this.#host.id) {
      const tag = this.#host.tagName.toLowerCase();
      this.#host.id = `${tag}-${crypto.randomUUID().slice(0, 8)}`;
      this.#minted = true;
      if (
        globalThis.__DEV__ !== false &&
        (this.#opts.attribute === 'aria-labelledby' ||
          this.#opts.attribute === 'aria-errormessage')
      ) {
        console.warn(
          `<${this.#host.tagName.toLowerCase()}>: No id set on host — minted "${this.#host.id}". ` +
          `Set id explicitly for SSR-safe ${this.#opts.attribute} association.`
        );
      }
    }
    this.#write();
  }

  hostUpdated(): void {
    this.#write();
  }

  hostDisconnected(): void {
    this.#detach();
  }

  #write(): void {
    const targetId = this.#opts.target();
    const target = targetId ? resolveTarget(this.#host, targetId) : null;
    if (target !== this.#target || this.#host.id !== this.#token) this.#detach();
    if (!target) return;

    const attr = this.#opts.attribute;
    const existing = (target.getAttribute(attr) ?? '').split(' ').filter(Boolean);
    if (!existing.includes(this.#host.id)) {
      existing.push(this.#host.id);
      target.setAttribute(attr, existing.join(' '));
    }
    this.#target = target;
    this.#token = this.#host.id;

    if (this.#opts.also) {
      let attrs = sharedAttrs.get(target);
      if (!attrs) sharedAttrs.set(target, (attrs = new Map()));
      for (const [k, v] of Object.entries(this.#opts.also)) {
        if (v === undefined) continue;
        let shared = attrs.get(k);
        if (!shared) attrs.set(k, (shared = { previous: target.getAttribute(k), owners: new Set() }));
        shared.owners.add(this);
        target.setAttribute(k, v);
      }
    }
  }

  #detach(): void {
    const target = this.#target;
    const token = this.#token;
    this.#target = null;
    this.#token = null;
    if (!target) return;

    const attr = this.#opts.attribute;
    const tokens = (target.getAttribute(attr) ?? '')
      .split(' ')
      .filter(t => t && t !== token);
    if (tokens.length) {
      target.setAttribute(attr, tokens.join(' '));
    } else {
      target.removeAttribute(attr);
    }

    const attrs = sharedAttrs.get(target);
    if (!attrs) return;
    for (const [k, shared] of attrs) {
      if (!shared.owners.delete(this) || shared.owners.size) continue;
      if (shared.previous === null) target.removeAttribute(k);
      else target.setAttribute(k, shared.previous);
      attrs.delete(k);
    }
    if (!attrs.size) sharedAttrs.delete(target);
  }
}
