import { fixture, html, expect } from '@open-wc/testing';
import type { DsToast } from '../src/ds-toast/ds-toast.js';
import '../src/ds-toast/ds-toast.js';

describe('gl-toast', () => {
  it('defaults tone to info, dismissible to false, and sets role="status"', async () => {
    const el = await fixture<DsToast>(html`
      <gl-toast>
        <span slot="header">Saved</span>
        Changes have been synced.
      </gl-toast>
    `);
    expect(el.tone).to.equal('info');
    expect(el.dismissible).to.equal(false);
    expect(el.getAttribute('role')).to.equal('status');
    expect(el.shadowRoot!.querySelector('[part="content"]')).to.exist;
    expect(el.shadowRoot!.querySelector('slot[name="dismiss"]')).to.equal(null);
  });

  it('sets role="alert" when tone="error", syncs dynamic tone changes, and preserves explicit role', async () => {
    const err = await fixture<DsToast>(html`<gl-toast tone="error">Failed to save.</gl-toast>`);
    expect(err.getAttribute('role')).to.equal('alert');

    err.tone = 'success';
    await err.updateComplete;
    expect(err.getAttribute('role')).to.equal('status');

    const custom = await fixture<DsToast>(html`<gl-toast tone="error" role="none">Inside live region</gl-toast>`);
    expect(custom.getAttribute('role')).to.equal('none');
    custom.tone = 'info';
    await custom.updateComplete;
    expect(custom.getAttribute('role')).to.equal('none');
  });

  it('uses high-contrast main ink for warning header and honors hidden', async () => {
    const el = await fixture<DsToast>(html`
      <gl-toast tone="warning">
        <span slot="header">Warning</span>
        Check storage quota.
      </gl-toast>
    `);
    const header = el.querySelector<HTMLElement>('[slot="header"]')!;
    expect(getComputedStyle(header).color).to.equal('rgb(29, 29, 31)');

    el.hidden = true;
    expect(getComputedStyle(el).display).to.equal('none');
  });

  it('renders dismiss slot only when dismissible is true', async () => {
    const el = await fixture<DsToast>(html`
      <gl-toast dismissible>
        <span slot="header">Notice</span>
        File uploaded.
        <button slot="action" type="button">Undo</button>
        <button slot="dismiss" type="button" aria-label="Dismiss">×</button>
      </gl-toast>
    `);
    const dismissSlot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="dismiss"]');
    expect(dismissSlot).to.exist;
    expect(dismissSlot!.assignedElements().length).to.equal(1);

    el.dismissible = false;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('slot[name="dismiss"]')).to.equal(null);
  });
});
