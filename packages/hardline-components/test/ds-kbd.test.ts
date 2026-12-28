import { fixture, html, expect } from '@open-wc/testing';
import type { DsKbd } from '../src/ds-kbd/ds-kbd.js';
import '../src/ds-kbd/ds-kbd.js';

describe('hl-kbd', () => {
  it('defaults size to md and reflects size attribute', async () => {
    const el = await fixture<DsKbd>(html`<hl-kbd>Ctrl</hl-kbd>`);
    expect(el.size).to.equal('md');
    expect(el.getAttribute('size')).to.equal('md');

    el.size = 'sm';
    await el.updateComplete;
    expect(el.getAttribute('size')).to.equal('sm');
  });

  it('renders only a default slot without shadow wrapper elements', async () => {
    const el = await fixture<DsKbd>(html`<hl-kbd><kbd>K</kbd></hl-kbd>`);
    const children = [...el.shadowRoot!.children];
    expect(children.length).to.equal(1);
    expect(children[0].tagName).to.equal('SLOT');
  });

  it('inherits font and strips native chrome on slotted kbd', async () => {
    const el = await fixture<DsKbd>(html`<hl-kbd><kbd>Shift</kbd></hl-kbd>`);
    const kbd = el.querySelector('kbd')!;
    const hostStyle = getComputedStyle(el);
    const kbdStyle = getComputedStyle(kbd);
    expect(hostStyle.borderRadius).to.equal('0px');
    expect(kbdStyle.fontFamily).to.equal(hostStyle.fontFamily);
    expect(kbdStyle.fontSize).to.equal(hostStyle.fontSize);
    expect(kbdStyle.paddingTop).to.equal('0px');
  });

  it('applies smaller typography for size=sm', async () => {
    const md = await fixture<DsKbd>(html`<hl-kbd>A</hl-kbd>`);
    const sm = await fixture<DsKbd>(html`<hl-kbd size="sm">A</hl-kbd>`);
    expect(parseFloat(getComputedStyle(sm).fontSize)).to.be.lessThan(parseFloat(getComputedStyle(md).fontSize));
  });
});
