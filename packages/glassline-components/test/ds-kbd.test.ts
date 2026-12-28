import { fixture, html, expect } from '@open-wc/testing';
import type { DsKbd } from '../src/ds-kbd/ds-kbd.js';
import '../src/ds-kbd/ds-kbd.js';

describe('gl-kbd', () => {
  it('defaults size to md and reflects size changes', async () => {
    const el = await fixture<DsKbd>(html`<gl-kbd><kbd>⌘</kbd></gl-kbd>`);
    expect(el.size).to.equal('md');
    expect(el.getAttribute('size')).to.equal('md');

    el.size = 'sm';
    await el.updateComplete;
    expect(el.getAttribute('size')).to.equal('sm');
  });

  it('projects text and slotted kbd content with smaller typography at size="sm"', async () => {
    const md = await fixture<DsKbd>(html`<gl-kbd><kbd>K</kbd></gl-kbd>`);
    const sm = await fixture<DsKbd>(html`<gl-kbd size="sm"><kbd>K</kbd></gl-kbd>`);

    expect(md.textContent?.trim()).to.equal('K');
    expect(parseFloat(getComputedStyle(sm).fontSize)).to.be.lessThan(
      parseFloat(getComputedStyle(md).fontSize)
    );

    const inner = md.querySelector('kbd')!;
    expect(getComputedStyle(inner).borderTopStyle).to.equal('none');
    expect(getComputedStyle(inner).paddingTop).to.equal('0px');
  });
});
