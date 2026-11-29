import { fixture, html, expect } from '@open-wc/testing';
import type { DsDivider } from '../src/ds-divider/ds-divider.js';
import '../src/ds-divider/ds-divider.js';

describe('il-divider', () => {
  it('has role separator', async () => {
    const el = await fixture<DsDivider>(html`<il-divider></il-divider>`);
    expect(el.getAttribute('role')).to.equal('separator');
  });

  it('defaults orientation to horizontal', async () => {
    const el = await fixture<DsDivider>(html`<il-divider></il-divider>`);
    expect(el.orientation).to.equal('horizontal');
  });

  it('reflects orientation attribute', async () => {
    const el = await fixture<DsDivider>(html`<il-divider orientation="vertical"></il-divider>`);
    expect(el.getAttribute('orientation')).to.equal('vertical');
  });
  it('draws a 1px solid rule by default', async () => {
    const el = await fixture<DsDivider>(html`<il-divider></il-divider>`);
    const s = getComputedStyle(el);
    expect(s.borderTopStyle).to.equal('solid');
    expect(s.borderTopWidth).to.equal('1px');
    expect(s.height).to.equal('1px');
  });

  it('can be set as a double rule through custom properties', async () => {
    const el = await fixture<DsDivider>(html`
      <il-divider style="--il-divider-style: double; --il-divider-width: 3px;"></il-divider>
    `);
    const s = getComputedStyle(el);
    expect(s.borderTopStyle).to.equal('double');
    expect(s.borderTopWidth).to.equal('3px');
    expect(s.height).to.equal('3px');
  });

  it('vertical orientation draws a left rule', async () => {
    const el = await fixture<DsDivider>(html`<il-divider orientation="vertical"></il-divider>`);
    const s = getComputedStyle(el);
    expect(s.borderLeftStyle).to.equal('solid');
    expect(s.borderTopStyle).to.equal('none');
  });
});
