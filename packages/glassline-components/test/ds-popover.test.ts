import { fixture, html, expect } from '@open-wc/testing';
import type { DsPopover } from '../src/ds-popover/ds-popover.js';
import '../src/ds-popover/ds-popover.js';

describe('gl-popover', () => {
  it('defaults to popover="auto", placement bottom-start, variant panel, and hidden while closed', async () => {
    const el = await fixture<DsPopover>(html`<gl-popover>Popover body</gl-popover>`);
    expect(el.getAttribute('popover')).to.equal('auto');
    expect(el.placement).to.equal('bottom-start');
    expect(el.variant).to.equal('panel');
    expect(getComputedStyle(el).display).to.equal('none');
  });

  it('preserves consumer-specified popover="manual" and opens via showPopover()', async () => {
    const el = await fixture<DsPopover>(html`<gl-popover popover="manual">Manual</gl-popover>`);
    expect(el.getAttribute('popover')).to.equal('manual');
    el.showPopover();
    expect(el.matches(':popover-open')).to.equal(true);
    expect(getComputedStyle(el).display).to.equal('block');
    el.hidePopover();
    expect(el.matches(':popover-open')).to.equal(false);
    expect(getComputedStyle(el).display).to.equal('none');
  });

  it('opens via native popovertarget button', async () => {
    const wrap = await fixture<HTMLDivElement>(html`
      <div>
        <button id="pop-trg" popovertarget="pop-target">Open</button>
        <gl-popover id="pop-target">Anchored content</gl-popover>
      </div>
    `);
    const btn = wrap.querySelector<HTMLButtonElement>('#pop-trg')!;
    const pop = wrap.querySelector<DsPopover>('#pop-target')!;
    btn.click();
    expect(pop.matches(':popover-open')).to.equal(true);
    pop.hidePopover();
  });

  it('supports menu roving focus (ArrowDown/ArrowUp/Home/End) and skips disabled items', async () => {
    const el = await fixture<DsPopover>(html`
      <gl-popover variant="menu" role="menu">
        <button role="menuitem" id="m1">Edit</button>
        <button role="menuitem" id="m2" disabled>Archive</button>
        <button role="menuitem" id="m3">Delete</button>
      </gl-popover>
    `);
    el.showPopover();
    await new Promise((r) => setTimeout(r, 0));

    const m1 = el.querySelector<HTMLButtonElement>('#m1')!;
    const m3 = el.querySelector<HTMLButtonElement>('#m3')!;
    expect(document.activeElement).to.equal(m1);

    m1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    expect(document.activeElement).to.equal(m3);

    m3.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    expect(document.activeElement).to.equal(m1);

    m1.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    expect(document.activeElement).to.equal(m3);

    el.hidePopover();
  });

  it('anchors via `for` attribute under native CSS Anchor Positioning and cleans up on hide', async () => {
    const wrap = await fixture<HTMLDivElement>(html`
      <div>
        <button id="pop-for-btn">Anchor</button>
        <gl-popover for="pop-for-btn">Anchored via for</gl-popover>
      </div>
    `);
    const btn = wrap.querySelector<HTMLButtonElement>('#pop-for-btn')!;
    const pop = wrap.querySelector<DsPopover>('gl-popover')!;
    pop.showPopover();
    await new Promise((r) => setTimeout(r, 0));

    if (CSS.supports('position-area: block-end')) {
      const assignedName = btn.style.getPropertyValue('anchor-name');
      expect(assignedName).to.match(/^--ds-pop-\d+$/);
      expect(pop.style.getPropertyValue('position-anchor')).to.equal(assignedName);
    }

    pop.hidePopover();
    await new Promise((r) => setTimeout(r, 0));
    expect(btn.style.getPropertyValue('anchor-name')).to.equal('');
    expect(pop.style.getPropertyValue('position-anchor')).to.equal('');
  });
});
