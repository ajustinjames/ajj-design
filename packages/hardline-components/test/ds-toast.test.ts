import { fixture, html, expect } from '@open-wc/testing';
import type { DsToast } from '../src/ds-toast/ds-toast.js';
import '../src/ds-toast/ds-toast.js';

describe('hl-toast', () => {
  it('defaults tone to info, dismissible to false, and sets role=status', async () => {
    const el = await fixture<DsToast>(html`<hl-toast>Saved changes.</hl-toast>`);
    expect(el.tone).to.equal('info');
    expect(el.dismissible).to.equal(false);
    expect(el.getAttribute('tone')).to.equal('info');
    expect(el.getAttribute('role')).to.equal('status');
    expect(el.shadowRoot!.querySelector('[part="content"]')).to.exist;
  });

  it('sets role=alert on error tone and role=status on non-error tones', async () => {
    const err = await fixture<DsToast>(html`<hl-toast tone="error">Build failed.</hl-toast>`);
    expect(err.getAttribute('role')).to.equal('alert');

    const success = await fixture<DsToast>(html`<hl-toast tone="success">Deployed.</hl-toast>`);
    expect(success.getAttribute('role')).to.equal('status');

    const warning = await fixture<DsToast>(html`<hl-toast tone="warning">Quota low.</hl-toast>`);
    expect(warning.getAttribute('role')).to.equal('status');
  });

  it('preserves an explicit author-supplied role', async () => {
    const el = await fixture<DsToast>(html`<hl-toast tone="error" role="status">Custom role</hl-toast>`);
    expect(el.getAttribute('role')).to.equal('status');

    el.tone = 'info';
    await el.updateComplete;
    expect(el.getAttribute('role')).to.equal('status');
  });

  it('updates its own role when tone changes dynamically and honors hidden', async () => {
    const el = await fixture<DsToast>(html`<hl-toast tone="info">Saving…</hl-toast>`);
    expect(el.getAttribute('role')).to.equal('status');

    el.tone = 'error';
    await el.updateComplete;
    expect(el.getAttribute('role')).to.equal('alert');

    el.tone = 'success';
    await el.updateComplete;
    expect(el.getAttribute('role')).to.equal('status');

    el.hidden = true;
    expect(getComputedStyle(el).display).to.equal('none');
  });

  it('renders header, body, action, and conditional dismiss slots', async () => {
    const el = await fixture<DsToast>(html`
      <hl-toast>
        <span slot="header" id="hdr">Notice</span>
        Message body.
        <button slot="action" id="act">Undo</button>
        <button slot="dismiss" id="dis" aria-label="Dismiss">×</button>
      </hl-toast>
    `);
    expect(el.shadowRoot!.querySelector('slot[name="header"]')).to.exist;
    expect(el.shadowRoot!.querySelector('slot[name="action"]')).to.exist;
    expect(el.shadowRoot!.querySelector('slot[name="dismiss"]')).to.equal(null);

    el.dismissible = true;
    await el.updateComplete;
    expect(el.hasAttribute('dismissible')).to.equal(true);
    const dismissSlot = el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name="dismiss"]')!;
    expect(dismissSlot).to.exist;
    expect(dismissSlot.assignedElements()).to.deep.equal([el.querySelector('#dis')]);
  });

  it('keeps 0px border-radius and reflects distinct tone border colors', async () => {
    const success = await fixture<DsToast>(html`<hl-toast tone="success">OK</hl-toast>`);
    const error = await fixture<DsToast>(html`<hl-toast tone="error">Failed</hl-toast>`);
    expect(getComputedStyle(success).borderRadius).to.equal('0px');
    expect(getComputedStyle(success).borderInlineStartColor).to.not.equal(
      getComputedStyle(error).borderInlineStartColor,
    );
  });
});
