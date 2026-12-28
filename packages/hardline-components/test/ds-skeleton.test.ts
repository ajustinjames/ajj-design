import { fixture, html, expect } from '@open-wc/testing';
import type { DsSkeleton } from '../src/ds-skeleton/ds-skeleton.js';
import '../src/ds-skeleton/ds-skeleton.js';

describe('hl-skeleton', () => {
  it('defaults shape to text and animated to false, reflecting attributes', async () => {
    const el = await fixture<DsSkeleton>(html`<hl-skeleton></hl-skeleton>`);
    expect(el.shape).to.equal('text');
    expect(el.animated).to.equal(false);
    expect(el.getAttribute('shape')).to.equal('text');
    expect(el.hasAttribute('animated')).to.equal(false);
    expect(el.shadowRoot!.childElementCount).to.equal(0);
  });

  it('sets aria-hidden=true by default when no accessibility attributes are present', async () => {
    const el = await fixture<DsSkeleton>(html`<hl-skeleton></hl-skeleton>`);
    expect(el.getAttribute('aria-hidden')).to.equal('true');
  });

  it('preserves explicit aria-hidden, role, or aria-label attributes', async () => {
    const withHidden = await fixture<DsSkeleton>(html`<hl-skeleton aria-hidden="false"></hl-skeleton>`);
    expect(withHidden.getAttribute('aria-hidden')).to.equal('false');

    const withRole = await fixture<DsSkeleton>(html`<hl-skeleton role="status"></hl-skeleton>`);
    expect(withRole.hasAttribute('aria-hidden')).to.equal(false);

    const withLabel = await fixture<DsSkeleton>(html`<hl-skeleton aria-label="Loading profile"></hl-skeleton>`);
    expect(withLabel.hasAttribute('aria-hidden')).to.equal(false);
  });

  it('maps width and height attributes to --_w and --_h and clears them when unset', async () => {
    const el = await fixture<DsSkeleton>(html`<hl-skeleton width="180px" height="24px"></hl-skeleton>`);
    expect(el.style.getPropertyValue('--_w')).to.equal('180px');
    expect(el.style.getPropertyValue('--_h')).to.equal('24px');
    expect(getComputedStyle(el).width).to.equal('180px');
    expect(getComputedStyle(el).height).to.equal('24px');

    el.width = undefined;
    el.height = undefined;
    await el.updateComplete;
    expect(el.style.getPropertyValue('--_w')).to.equal('');
    expect(el.style.getPropertyValue('--_h')).to.equal('');
  });

  it('supports block and circle shapes while keeping 0px border-radius', async () => {
    const block = await fixture<DsSkeleton>(html`<hl-skeleton shape="block"></hl-skeleton>`);
    expect(getComputedStyle(block).height).to.equal('48px');
    expect(getComputedStyle(block).borderRadius).to.equal('0px');

    const circle = await fixture<DsSkeleton>(html`<hl-skeleton shape="circle"></hl-skeleton>`);
    expect(getComputedStyle(circle).width).to.equal('40px');
    expect(getComputedStyle(circle).height).to.equal('40px');
    expect(getComputedStyle(circle).borderRadius).to.equal('0px');
  });

  it('reflects animated attribute', async () => {
    const el = await fixture<DsSkeleton>(html`<hl-skeleton animated></hl-skeleton>`);
    expect(el.animated).to.equal(true);
    expect(el.hasAttribute('animated')).to.equal(true);
  });
});
