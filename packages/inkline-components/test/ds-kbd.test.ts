import { fixture, html, expect } from '@open-wc/testing';
import type { DsKbd } from '../src/ds-kbd/ds-kbd.js';
import '../src/ds-kbd/ds-kbd.js';

describe('il-kbd', () => {
  it('defaults size to md and reflects size attribute', async () => {
    const el = await fixture<DsKbd>(html`<il-kbd><kbd>K</kbd></il-kbd>`);
    expect(el.size).to.equal('md');
    expect(el.getAttribute('size')).to.equal('md');

    el.size = 'sm';
    await el.updateComplete;
    expect(el.getAttribute('size')).to.equal('sm');
  });

  it('projects slotted content and resets slotted kbd chrome', async () => {
    const el = await fixture<DsKbd>(html`<il-kbd><kbd>Enter</kbd></il-kbd>`);
    const kbd = el.querySelector('kbd')!;
    expect(kbd.textContent).to.equal('Enter');
    const s = getComputedStyle(kbd);
    expect(s.borderTopWidth).to.equal('0px');
    expect(s.paddingTop).to.equal('0px');
  });

  it('applies Inkline hairline rule, square corners, and zero shadow', async () => {
    const el = await fixture<DsKbd>(html`<il-kbd><kbd>⌘</kbd></il-kbd>`);
    const s = getComputedStyle(el);
    expect(s.borderTopWidth).to.equal('1px');
    expect(s.borderTopLeftRadius).to.equal('0px');
    expect(s.boxShadow).to.equal('none');
  });

  it('uses a smaller font size when size is sm', async () => {
    const md = await fixture<DsKbd>(html`<il-kbd><kbd>A</kbd></il-kbd>`);
    const sm = await fixture<DsKbd>(html`<il-kbd size="sm"><kbd>A</kbd></il-kbd>`);
    expect(parseFloat(getComputedStyle(sm).fontSize)).to.be.lessThan(
      parseFloat(getComputedStyle(md).fontSize)
    );
  });
});
