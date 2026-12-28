import { fixture, html, expect } from '@open-wc/testing';
import type { DsToast } from '../src/ds-toast/ds-toast.js';
import '../src/ds-toast/ds-toast.js';

describe('il-toast', () => {
  it('defaults tone to info, dismissible to false, and sets role="status"', async () => {
    const el = await fixture<DsToast>(html`<il-toast>Edition archived.</il-toast>`);
    expect(el.tone).to.equal('info');
    expect(el.dismissible).to.equal(false);
    expect(el.getAttribute('tone')).to.equal('info');
    expect(el.getAttribute('role')).to.equal('status');
    expect(el.shadowRoot!.querySelector('[part="content"]')).to.exist;
    expect(el.shadowRoot!.querySelector('slot[name="dismiss"]')).to.not.exist;
  });

  it('sets role="alert" when tone is error, syncs dynamic tone changes, and preserves consumer-supplied role', async () => {
    const err = await fixture<DsToast>(html`<il-toast tone="error">Dispatch failed.</il-toast>`);
    expect(err.getAttribute('role')).to.equal('alert');

    err.tone = 'info';
    await err.updateComplete;
    expect(err.getAttribute('role')).to.equal('status');

    err.hidden = true;
    expect(getComputedStyle(err).display).to.equal('none');

    const custom = await fixture<DsToast>(html`<il-toast tone="error" role="status">Custom role</il-toast>`);
    expect(custom.getAttribute('role')).to.equal('status');
    custom.tone = 'info';
    await custom.updateComplete;
    expect(custom.getAttribute('role')).to.equal('status');
  });

  it('renders dismiss slot only when dismissible is true', async () => {
    const el = await fixture<DsToast>(html`
      <il-toast dismissible>
        <span slot="header">Notice</span>
        Body copy.
        <button slot="action" type="button">Undo</button>
        <button slot="dismiss" type="button" aria-label="Dismiss">×</button>
      </il-toast>
    `);
    const dismissSlot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="dismiss"]');
    expect(dismissSlot).to.exist;
    expect(dismissSlot!.assignedElements().length).to.equal(1);

    el.dismissible = false;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('slot[name="dismiss"]')).to.not.exist;
  });

  it('renders editorial double top rule, small-caps header, old-style figures, and zero shadow', async () => {
    const el = await fixture<DsToast>(html`
      <il-toast tone="error">
        <span slot="header">Dispatch failed</span>
        Issue 43 could not be published.
      </il-toast>
    `);
    const s = getComputedStyle(el);
    expect(s.borderTopStyle).to.equal('double');
    expect(s.borderTopColor).to.equal('rgb(180, 35, 24)');
    expect(s.borderTopLeftRadius).to.equal('0px');
    expect(s.boxShadow).to.equal('none');
    expect(s.fontVariantNumeric).to.include('oldstyle-nums');
    expect(s.fontVariantNumeric).to.include('proportional-nums');

    const header = el.querySelector('[slot="header"]')!;
    const hs = getComputedStyle(header);
    expect(hs.fontVariantCaps).to.equal('all-small-caps');
    expect(hs.textTransform).to.equal('none');
  });

  it('allows overriding --il-toast-tone-color on the host', async () => {
    const el = await fixture<DsToast>(html`
      <il-toast tone="info" style="--il-toast-tone-color: rgb(1, 2, 3)">Body</il-toast>
    `);
    expect(getComputedStyle(el).borderTopColor).to.equal('rgb(1, 2, 3)');
  });
});
