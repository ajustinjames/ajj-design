import { fixture, html, expect } from '@open-wc/testing';
import type { DsCode } from '../src/ds-code/ds-code.js';
import '../src/ds-code/ds-code.js';

describe('il-code', () => {
  it('defaults inline to false', async () => {
    const el = await fixture<DsCode>(html`<il-code>const x = 1;</il-code>`);
    expect(el.inline).to.be.false;
  });

  it('reflects inline attribute', async () => {
    const el = await fixture<DsCode>(html`<il-code inline>const x = 1;</il-code>`);
    expect(el.hasAttribute('inline')).to.be.true;
  });

  it('accepts language prop', async () => {
    const el = await fixture<DsCode>(html`<il-code language="typescript">const x = 1;</il-code>`);
    expect(el.language).to.equal('typescript');
  });
});
