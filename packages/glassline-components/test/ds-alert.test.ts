import { fixture, html, expect } from '@open-wc/testing';
import type { DsAlert } from '../src/ds-alert/ds-alert.js';
import '../src/ds-alert/ds-alert.js';

describe('gl-alert', () => {
  it('has role=alert on host', async () => {
    const el = await fixture<DsAlert>(html`<gl-alert tone="info">message</gl-alert>`);
    expect(el.getAttribute('role')).to.equal('alert');
  });

  it('defaults tone to info', async () => {
    const el = await fixture<DsAlert>(html`<gl-alert>message</gl-alert>`);
    expect(el.tone).to.equal('info');
  });

  it('reflects tone attribute', async () => {
    const el = await fixture<DsAlert>(html`<gl-alert tone="error">message</gl-alert>`);
    expect(el.getAttribute('tone')).to.equal('error');
  });

  it('renders header slot', async () => {
    const el = await fixture<DsAlert>(html`
      <gl-alert><span slot="header" id="hdr">Alert Title</span><p>body</p></gl-alert>
    `);
    expect(el.querySelector('#hdr')).to.exist;
  });

  for (const tone of ['info', 'success', 'warning', 'error'] as const) {
    it(`has matching left and right borders for tone=${tone}`, async () => {
      const el = await fixture<DsAlert>(html`<gl-alert tone=${tone}>message</gl-alert>`);
      const style = getComputedStyle(el);
      expect(style.borderLeftWidth).to.equal(style.borderRightWidth);
      expect(style.borderLeftColor).to.equal(style.borderRightColor);
      expect(style.borderLeftStyle).to.equal(style.borderRightStyle);
    });
  }
});
