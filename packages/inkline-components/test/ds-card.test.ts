import { fixture, html, expect } from '@open-wc/testing';
import type { DsCard } from '../src/ds-card/ds-card.js';
import '../src/ds-card/ds-card.js';

describe('il-card', () => {
  it('has default elevation of 1', async () => {
    const el = await fixture<DsCard>(html`<il-card></il-card>`);
    expect(el.elevation).to.equal(1);
  });

  it('reflects elevation as attribute', async () => {
    const el = await fixture<DsCard>(html`<il-card elevation="2"></il-card>`);
    expect(el.getAttribute('elevation')).to.equal('2');
    expect(el.elevation).to.equal(2);
  });

  it('elevation 3 reflects attribute "3"', async () => {
    const el = await fixture<DsCard>(html`<il-card elevation="3"></il-card>`);
    expect(el.getAttribute('elevation')).to.equal('3');
  });

  it('renders slotted content in default slot', async () => {
    const el = await fixture<DsCard>(html`
      <il-card><p id="body">content</p></il-card>
    `);
    const slotted = el.querySelector('#body');
    expect(slotted).to.exist;
    expect(slotted!.textContent).to.equal('content');
  });

  it('renders content in named header slot', async () => {
    const el = await fixture<DsCard>(html`
      <il-card><span slot="header" id="hdr">Header</span></il-card>
    `);
    const hdr = el.querySelector('#hdr');
    expect(hdr).to.exist;
  });

  it('has display: block on :host', async () => {
    const el = await fixture<DsCard>(html`<il-card></il-card>`);
    const display = getComputedStyle(el).display;
    expect(display).to.equal('block');
  });

  it('defaults interactive to false', async () => {
    const el = await fixture<DsCard>(html`<il-card>content</il-card>`);
    expect(el.interactive).to.be.false;
    expect(el.hasAttribute('interactive')).to.be.false;
  });

  it('reflects interactive attribute when true', async () => {
    const el = await fixture<DsCard>(html`<il-card interactive>content</il-card>`);
    expect(el.interactive).to.be.true;
    expect(el.hasAttribute('interactive')).to.be.true;
  });
  it('elevation 1 is a hairline frame with no shadow', async () => {
    const el = await fixture<DsCard>(html`<il-card>content</il-card>`);
    const s = getComputedStyle(el);
    expect(s.boxShadow).to.equal('none');
    expect(s.borderTopStyle).to.equal('solid');
    expect(s.borderTopWidth).to.equal('1px');
  });

  it('elevation 2 adds a heavier ink rule on top', async () => {
    const el = await fixture<DsCard>(html`<il-card elevation="2">content</il-card>`);
    const s = getComputedStyle(el);
    expect(s.borderTopWidth).to.equal('2px');
    expect(s.borderBottomWidth).to.equal('1px');
  });

  it('elevation 3 is a double-rule frame', async () => {
    const el = await fixture<DsCard>(html`<il-card elevation="3">content</il-card>`);
    const s = getComputedStyle(el);
    expect(s.borderTopStyle).to.equal('double');
    expect(s.borderLeftStyle).to.equal('double');
    expect(s.borderTopWidth).to.equal('3px');
  });
});
