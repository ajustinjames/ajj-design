import { fixture, html, expect } from '@open-wc/testing';
import type { DsSkeleton } from '../src/ds-skeleton/ds-skeleton.js';
import '../src/ds-skeleton/ds-skeleton.js';

describe('gl-skeleton', () => {
  it('defaults shape to text, animated to false, and sets aria-hidden="true"', async () => {
    const el = await fixture<DsSkeleton>(html`<gl-skeleton></gl-skeleton>`);
    expect(el.shape).to.equal('text');
    expect(el.animated).to.equal(false);
    expect(el.getAttribute('shape')).to.equal('text');
    expect(el.getAttribute('aria-hidden')).to.equal('true');
  });

  it('respects consumer-provided accessibility attributes', async () => {
    const withRole = await fixture<DsSkeleton>(html`<gl-skeleton role="progressbar"></gl-skeleton>`);
    expect(withRole.hasAttribute('aria-hidden')).to.equal(false);

    const withLabel = await fixture<DsSkeleton>(html`<gl-skeleton aria-label="Loading card"></gl-skeleton>`);
    expect(withLabel.hasAttribute('aria-hidden')).to.equal(false);

    const withAriaHidden = await fixture<DsSkeleton>(html`<gl-skeleton aria-hidden="false"></gl-skeleton>`);
    expect(withAriaHidden.getAttribute('aria-hidden')).to.equal('false');
  });

  it('sets and clears --_w and --_h CSS variables from width and height props', async () => {
    const el = await fixture<DsSkeleton>(html`<gl-skeleton width="180px" height="24px"></gl-skeleton>`);
    expect(el.style.getPropertyValue('--_w')).to.equal('180px');
    expect(el.style.getPropertyValue('--_h')).to.equal('24px');

    el.width = undefined;
    el.height = undefined;
    await el.updateComplete;
    expect(el.style.getPropertyValue('--_w')).to.equal('');
    expect(el.style.getPropertyValue('--_h')).to.equal('');
  });

  it('renders circular geometry for shape="circle" and reflects animated', async () => {
    const el = await fixture<DsSkeleton>(html`<gl-skeleton shape="circle" animated></gl-skeleton>`);
    expect(el.shape).to.equal('circle');
    expect(el.animated).to.equal(true);
    expect(el.hasAttribute('animated')).to.equal(true);
    expect(getComputedStyle(el).borderRadius).to.equal('50%');
  });
});
