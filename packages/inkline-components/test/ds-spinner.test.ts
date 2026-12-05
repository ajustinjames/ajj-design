import { fixture, html, expect } from '@open-wc/testing';
import type { DsSpinner } from '../src/ds-spinner/ds-spinner.js';
import '../src/ds-spinner/ds-spinner.js';

describe('il-spinner', () => {
  it('has role=status in shadow DOM', async () => {
    const el = await fixture<DsSpinner>(html`<il-spinner></il-spinner>`);
    const inner = el.shadowRoot!.querySelector('[role="status"]');
    expect(inner).to.exist;
  });

  it('defaults size to md', async () => {
    const el = await fixture<DsSpinner>(html`<il-spinner></il-spinner>`);
    expect(el.size).to.equal('md');
  });

  it('defaults label to Loading', async () => {
    const el = await fixture<DsSpinner>(html`<il-spinner></il-spinner>`);
    expect(el.label).to.equal('Loading');
  });

  it('binds aria-label to label prop', async () => {
    const el = await fixture<DsSpinner>(html`<il-spinner label="Saving"></il-spinner>`);
    const inner = el.shadowRoot!.querySelector('[role="status"]')!;
    expect(inner.getAttribute('aria-label')).to.equal('Saving');
  });
  it('renders three dots hidden from assistive tech', async () => {
    const el = await fixture<DsSpinner>(html`<il-spinner></il-spinner>`);
    const dots = el.shadowRoot!.querySelector('.dots')!;
    expect(dots.getAttribute('aria-hidden')).to.equal('true');
    expect(dots.querySelectorAll('.dot').length).to.equal(3);
  });

  it('sizes the dots by size attribute', async () => {
    const el = await fixture<DsSpinner>(html`<il-spinner size="lg"></il-spinner>`);
    const dot = el.shadowRoot!.querySelector('.dot')!;
    expect(getComputedStyle(dot).width).to.equal('9px');
  });
});
