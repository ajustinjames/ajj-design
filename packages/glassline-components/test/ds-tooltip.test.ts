import { fixture, html, expect } from '@open-wc/testing';
import type { DsTooltip } from '../src/ds-tooltip/ds-tooltip.js';
import '../src/ds-tooltip/ds-tooltip.js';

describe('gl-tooltip', () => {
  it('is hidden by default', async () => {
    const el = await fixture<DsTooltip>(html`<gl-tooltip for="t-anchor">tip</gl-tooltip>`);
    const surface = el.shadowRoot!.querySelector<HTMLElement>('[role="tooltip"]')!;
    expect(getComputedStyle(surface).display).to.equal('none');
  });

  it('defaults placement to top', async () => {
    const el = await fixture<DsTooltip>(html`<gl-tooltip>tip</gl-tooltip>`);
    expect(el.placement).to.equal('top');
  });

  it('shows on mouseenter of anchor and hides on mouseleave', async () => {
    const btn = document.createElement('button');
    btn.id = 'tip-anchor';
    document.body.appendChild(btn);
    const el = await fixture<DsTooltip>(html`<gl-tooltip for="tip-anchor">hint</gl-tooltip>`);
    btn.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    await el.updateComplete;
    const surface = el.shadowRoot!.querySelector<HTMLElement>('[role="tooltip"]')!;
    expect(getComputedStyle(surface).display).not.to.equal('none');
    btn.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
    await el.updateComplete;
    expect(getComputedStyle(surface).display).to.equal('none');
    btn.remove();
  });

  it('positions top placement above the anchor', async () => {
    const btn = document.createElement('button');
    btn.id = 'tip-position-anchor';
    btn.getBoundingClientRect = () => ({
      x: 40,
      y: 100,
      top: 100,
      right: 140,
      bottom: 124,
      left: 40,
      width: 100,
      height: 24,
      toJSON: () => {},
    });
    document.body.appendChild(btn);

    const el = await fixture<DsTooltip>(html`<gl-tooltip for="tip-position-anchor">hint</gl-tooltip>`);
    const surface = el.shadowRoot!.querySelector<HTMLElement>('[role="tooltip"]')!;
    surface.getBoundingClientRect = () => ({
      x: 0,
      y: 0,
      top: 0,
      right: 48,
      bottom: 20,
      left: 0,
      width: 48,
      height: 20,
      toJSON: () => {},
    });

    btn.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    await el.updateComplete;
    await el.updateComplete;

    expect(surface.style.top).to.equal('72px');
    btn.remove();
  });

  it('attaches no global window/document listeners while hidden', async () => {
    const btn = document.createElement('button');
    btn.id = 'tip-lazy-anchor';
    document.body.appendChild(btn);

    const added: string[] = [];
    const origWinAdd = window.addEventListener.bind(window);
    const origDocAdd = document.addEventListener.bind(document);
    window.addEventListener = ((type: string, listener: EventListenerOrEventListenerObject, opts?: boolean | AddEventListenerOptions) => {
      if (type === 'scroll' || type === 'resize') added.push(`win:${type}`);
      return origWinAdd(type, listener, opts);
    }) as typeof window.addEventListener;
    document.addEventListener = ((type: string, listener: EventListenerOrEventListenerObject, opts?: boolean | AddEventListenerOptions) => {
      if (type === 'keydown') added.push(`doc:${type}`);
      return origDocAdd(type, listener, opts);
    }) as typeof document.addEventListener;

    try {
      await fixture<DsTooltip>(html`<gl-tooltip for="tip-lazy-anchor">hint</gl-tooltip>`);
      expect(added).to.deep.equal([]);
    } finally {
      window.addEventListener = origWinAdd;
      document.addEventListener = origDocAdd;
      btn.remove();
    }
  });

  it('hides on Escape keydown and stops repositioning once hidden', async () => {
    const btn = document.createElement('button');
    btn.id = 'tip-esc-anchor';
    let rectCalls = 0;
    const origRect = btn.getBoundingClientRect.bind(btn);
    btn.getBoundingClientRect = () => {
      rectCalls += 1;
      return origRect();
    };
    document.body.appendChild(btn);

    const el = await fixture<DsTooltip>(html`<gl-tooltip for="tip-esc-anchor">hint</gl-tooltip>`);
    const surface = el.shadowRoot!.querySelector<HTMLElement>('[role="tooltip"]')!;

    btn.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    await el.updateComplete;
    expect(getComputedStyle(surface).display).not.to.equal('none');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await el.updateComplete;
    expect(getComputedStyle(surface).display).to.equal('none');

    const beforeScroll = rectCalls;
    window.dispatchEvent(new Event('scroll'));
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    expect(rectCalls).to.equal(beforeScroll);
    btn.remove();
  });

  it('coalesces multiple synchronous scroll events into a single rAF reposition', async () => {
    const btn = document.createElement('button');
    btn.id = 'tip-raf-anchor';
    let rectCalls = 0;
    const origRect = btn.getBoundingClientRect.bind(btn);
    btn.getBoundingClientRect = () => {
      rectCalls += 1;
      return origRect();
    };
    document.body.appendChild(btn);

    const el = await fixture<DsTooltip>(html`<gl-tooltip for="tip-raf-anchor">hint</gl-tooltip>`);
    btn.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    await el.updateComplete;
    await el.updateComplete;

    rectCalls = 0;
    for (let i = 0; i < 5; i += 1) {
      window.dispatchEvent(new Event('scroll'));
    }
    expect(rectCalls).to.equal(0);

    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    await el.updateComplete;
    expect(rectCalls).to.equal(1);
    btn.remove();
  });

  it('hides and re-binds cleanly when `for` changes while visible', async () => {
    const first = document.createElement('button');
    first.id = 'tip-first';
    const second = document.createElement('button');
    second.id = 'tip-second';
    document.body.append(first, second);

    const el = await fixture<DsTooltip>(html`<gl-tooltip for="tip-first">hint</gl-tooltip>`);
    const surface = el.shadowRoot!.querySelector<HTMLElement>('[role="tooltip"]')!;

    first.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    await el.updateComplete;
    expect(getComputedStyle(surface).display).not.to.equal('none');

    el.for = 'tip-second';
    await el.updateComplete;
    expect(getComputedStyle(surface).display).to.equal('none');

    first.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    await el.updateComplete;
    expect(getComputedStyle(surface).display).to.equal('none');

    second.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    await el.updateComplete;
    expect(getComputedStyle(surface).display).not.to.equal('none');

    first.remove();
    second.remove();
  });

  it('cancels pending rAF and cleans up on disconnect', async () => {
    const btn = document.createElement('button');
    btn.id = 'tip-disc-anchor';
    let rectCalls = 0;
    const origRect = btn.getBoundingClientRect.bind(btn);
    btn.getBoundingClientRect = () => {
      rectCalls += 1;
      return origRect();
    };
    document.body.appendChild(btn);

    const el = await fixture<DsTooltip>(html`<gl-tooltip for="tip-disc-anchor">hint</gl-tooltip>`);
    btn.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    await el.updateComplete;
    await el.updateComplete;

    rectCalls = 0;
    window.dispatchEvent(new Event('scroll'));
    el.remove();

    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
    expect(rectCalls).to.equal(0);
    btn.remove();
  });
});
