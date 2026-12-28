import { fixture, html, expect } from '@open-wc/testing';
import type { DsSkeleton } from '../src/ds-skeleton/ds-skeleton.js';
import '../src/ds-skeleton/ds-skeleton.js';

describe('il-skeleton', () => {
  it('defaults shape to text, animated to false, and sets aria-hidden="true"', async () => {
    const el = await fixture<DsSkeleton>(html`<il-skeleton></il-skeleton>`);
    expect(el.shape).to.equal('text');
    expect(el.animated).to.equal(false);
    expect(el.getAttribute('shape')).to.equal('text');
    expect(el.hasAttribute('animated')).to.equal(false);
    expect(el.getAttribute('aria-hidden')).to.equal('true');
    expect(el.shadowRoot!.children.length).to.equal(0);
  });

  it('preserves explicit aria-hidden, role, or aria-label attributes', async () => {
    const withHidden = await fixture<DsSkeleton>(html`<il-skeleton aria-hidden="false"></il-skeleton>`);
    expect(withHidden.getAttribute('aria-hidden')).to.equal('false');

    const withRole = await fixture<DsSkeleton>(html`<il-skeleton role="progressbar"></il-skeleton>`);
    expect(withRole.hasAttribute('aria-hidden')).to.equal(false);

    const withLabel = await fixture<DsSkeleton>(html`<il-skeleton aria-label="Loading article"></il-skeleton>`);
    expect(withLabel.hasAttribute('aria-hidden')).to.equal(false);
  });

  it('maps width and height attributes to --_w and --_h CSS custom properties', async () => {
    const el = await fixture<DsSkeleton>(html`<il-skeleton width="160px" height="24px"></il-skeleton>`);
    expect(el.style.getPropertyValue('--_w')).to.equal('160px');
    expect(el.style.getPropertyValue('--_h')).to.equal('24px');
    expect(getComputedStyle(el).width).to.equal('160px');
    expect(getComputedStyle(el).height).to.equal('24px');

    el.width = undefined;
    el.height = undefined;
    await el.updateComplete;
    expect(el.style.getPropertyValue('--_w')).to.equal('');
    expect(el.style.getPropertyValue('--_h')).to.equal('');
  });

  it('applies shape dimensions while keeping 0px border-radius on all shapes including circle', async () => {
    const textEl = await fixture<DsSkeleton>(html`<il-skeleton shape="text"></il-skeleton>`);
    const blockEl = await fixture<DsSkeleton>(html`<il-skeleton shape="block"></il-skeleton>`);
    const circleEl = await fixture<DsSkeleton>(html`<il-skeleton shape="circle"></il-skeleton>`);

    expect(getComputedStyle(blockEl).height).to.equal('48px');
    expect(getComputedStyle(circleEl).width).to.equal('40px');
    expect(getComputedStyle(circleEl).height).to.equal('40px');

    for (const el of [textEl, blockEl, circleEl]) {
      const s = getComputedStyle(el);
      expect(s.borderTopLeftRadius, el.shape).to.equal('0px');
      expect(s.boxShadow, el.shape).to.equal('none');
    }
  });

  it('reflects animated attribute', async () => {
    const el = await fixture<DsSkeleton>(html`<il-skeleton animated></il-skeleton>`);
    expect(el.animated).to.equal(true);
    expect(el.hasAttribute('animated')).to.equal(true);
  });
});
