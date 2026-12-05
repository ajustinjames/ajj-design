import { fixture, html, expect } from '@open-wc/testing';
import type { DsLabel } from '../src/ds-label/ds-label.js';
import '../src/ds-label/ds-label.js';

describe('il-label', () => {
  it('has display: block', async () => {
    const el = await fixture<DsLabel>(html`<il-label>Field</il-label>`);
    expect(getComputedStyle(el).display).to.equal('block');
  });

  it('defaults tone to "default"', async () => {
    const el = await fixture<DsLabel>(html`<il-label>X</il-label>`);
    expect(el.tone).to.equal('default');
  });

  it('reflects tone attribute', async () => {
    const el = await fixture<DsLabel>(html`<il-label tone="muted">X</il-label>`);
    expect(el.getAttribute('tone')).to.equal('muted');
  });

  it('reflects accent tone attribute', async () => {
    const el = await fixture<DsLabel>(html`<il-label tone="accent">X</il-label>`);
    expect(el.getAttribute('tone')).to.equal('accent');
  });

  it('renders slotted text', async () => {
    const el = await fixture<DsLabel>(html`<il-label>System Key</il-label>`);
    expect(el.textContent?.trim()).to.equal('System Key');
  });

  it('reflects the "for" property as attribute', async () => {
    const el = await fixture<DsLabel>(html`<il-label for="my-input">Label</il-label>`);
    expect(el.getAttribute('for')).to.equal('my-input');
    expect(el.for).to.equal('my-input');
  });

  it('writes aria-labelledby on the target when "for" is set', async () => {
    const container = await fixture(html`
      <div>
        <il-label id="lbl" for="inp">Label</il-label>
        <input id="inp" />
      </div>
    `);
    const input = container.querySelector<HTMLInputElement>('#inp')!;
    expect(input.getAttribute('aria-labelledby')).to.include('lbl');
  });

  it('sets labels in small caps rather than uppercase', async () => {
    const el = await fixture<DsLabel>(html`<il-label>label text</il-label>`);
    expect(getComputedStyle(el).fontVariantCaps).to.equal('all-small-caps');
    expect(getComputedStyle(el).textTransform).to.equal('none');
  });
});
