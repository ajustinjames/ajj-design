import { fixture, html, expect } from '@open-wc/testing';
import type { DsAlert } from '../src/ds-alert/ds-alert.js';
import '../src/ds-alert/ds-alert.js';

describe('il-alert', () => {
  it('has role=alert on host', async () => {
    const el = await fixture<DsAlert>(html`<il-alert tone="info">message</il-alert>`);
    expect(el.getAttribute('role')).to.equal('alert');
  });

  it('defaults tone to info', async () => {
    const el = await fixture<DsAlert>(html`<il-alert>message</il-alert>`);
    expect(el.tone).to.equal('info');
  });

  it('reflects tone attribute', async () => {
    const el = await fixture<DsAlert>(html`<il-alert tone="error">message</il-alert>`);
    expect(el.getAttribute('tone')).to.equal('error');
  });

  it('renders header slot', async () => {
    const el = await fixture<DsAlert>(html`
      <il-alert><span slot="header" id="hdr">Alert Title</span><p>body</p></il-alert>
    `);
    expect(el.querySelector('#hdr')).to.exist;
  });
  it('marks the alert with a double rule in the tone color', async () => {
    const el = await fixture<DsAlert>(html`<il-alert tone="error">Body</il-alert>`);
    const s = getComputedStyle(el);
    expect(s.borderTopStyle).to.equal('double');
    // rgb(180, 35, 24) = #B42318, the status-error fallback
    expect(s.borderTopColor).to.equal('rgb(180, 35, 24)');
    expect(s.boxShadow).to.equal('none');
  });

  it('lets consumers override the tone color on the host', async () => {
    const el = await fixture<DsAlert>(html`
      <il-alert tone="info" style="--il-alert-tone-color: rgb(1, 2, 3)">Body</il-alert>
    `);
    expect(getComputedStyle(el).borderTopColor).to.equal('rgb(1, 2, 3)');
  });

  it('sets the header in small caps', async () => {
    const el = await fixture<DsAlert>(html`<il-alert><span slot="header">Note</span>Body</il-alert>`);
    const header = el.shadowRoot!.querySelector('.header')!;
    expect(getComputedStyle(header).fontVariantCaps).to.equal('all-small-caps');
  });

  it('collapses the header and actions rows when their slots are empty', async () => {
    const el = await fixture<DsAlert>(html`<il-alert>Body only</il-alert>`);
    expect(getComputedStyle(el.shadowRoot!.querySelector('.header')!).display).to.equal('none');
    expect(getComputedStyle(el.shadowRoot!.querySelector('.actions')!).display).to.equal('none');
  });

  it('shows the actions row when actions are slotted', async () => {
    const el = await fixture<DsAlert>(html`<il-alert>Body<button slot="actions">Undo</button></il-alert>`);
    await el.updateComplete;
    expect(getComputedStyle(el.shadowRoot!.querySelector('.actions')!).display).to.equal('block');
  });
});
