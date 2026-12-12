import { fixture, html, expect } from '@open-wc/testing';
import type { DsDisclosure } from '../src/ds-disclosure/ds-disclosure.js';
import '../src/ds-disclosure/ds-disclosure.js';

describe('il-disclosure', () => {
  it('is closed by default with default variant', async () => {
    const el = await fixture<DsDisclosure>(html`
      <il-disclosure>
        <span slot="summary">Details</span>
        <p>Body text</p>
      </il-disclosure>
    `);
    expect(el.open).to.equal(false);
    expect(el.variant).to.equal('default');
    expect(el.disabled).to.equal(false);
    const details = el.shadowRoot!.querySelector('details')!;
    expect(details.open).to.equal(false);
  });

  it('toggles open on summary click and re-dispatches ToggleEvent from host', async () => {
    const el = await fixture<DsDisclosure>(html`
      <il-disclosure>
        <span slot="summary">Shipping</span>
        <p>Standard delivery.</p>
      </il-disclosure>
    `);
    const events: string[] = [];
    el.addEventListener('toggle', (e) => {
      events.push((e as ToggleEvent).newState);
    });

    const summary = el.shadowRoot!.querySelector<HTMLElement>('summary')!;
    summary.click();
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;

    expect(el.open).to.equal(true);
    expect(el.hasAttribute('open')).to.equal(true);
    expect(events).to.deep.equal(['open']);

    summary.click();
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(el.open).to.equal(false);
    expect(events).to.deep.equal(['open', 'closed']);
  });

  it('reflects programmatic open changes to shadow details', async () => {
    const el = await fixture<DsDisclosure>(html`
      <il-disclosure variant="bordered">
        <span slot="summary">Specs</span>
        <p>Details</p>
      </il-disclosure>
    `);
    el.open = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('details')!.open).to.equal(true);
  });

  it('blocks toggling and sets aria-disabled when disabled', async () => {
    const el = await fixture<DsDisclosure>(html`
      <il-disclosure disabled>
        <span slot="summary">Locked</span>
        <p>Hidden</p>
      </il-disclosure>
    `);
    const summary = el.shadowRoot!.querySelector<HTMLElement>('summary')!;
    expect(summary.getAttribute('aria-disabled')).to.equal('true');
    expect(summary.getAttribute('tabindex')).to.equal('-1');
    summary.click();
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(el.open).to.equal(false);
  });

  it('marks the visual indicator aria-hidden', async () => {
    const el = await fixture<DsDisclosure>(html`
      <il-disclosure><span slot="summary">Info</span>Body</il-disclosure>
    `);
    const indicator = el.shadowRoot!.querySelector('.indicator')!;
    expect(indicator.getAttribute('aria-hidden')).to.equal('true');
  });
});
