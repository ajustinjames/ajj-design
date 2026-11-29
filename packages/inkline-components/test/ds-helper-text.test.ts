import { fixture, html, expect } from '@open-wc/testing';
import type { DsHelperText } from '../src/ds-helper-text/ds-helper-text.js';
import '../src/ds-helper-text/ds-helper-text.js';

describe('il-helper-text', () => {
  it('renders as inline-block', async () => {
    const el = await fixture<DsHelperText>(html`<il-helper-text>hint text</il-helper-text>`);
    expect(getComputedStyle(el).display).to.equal('inline-block');
  });

  it('accepts a for prop', async () => {
    const el = await fixture<DsHelperText>(html`<il-helper-text for="my-input">hint</il-helper-text>`);
    expect(el.for).to.equal('my-input');
  });

  it('adds aria-describedby to target when for is set', async () => {
    const input = document.createElement('input');
    input.id = 'target-inp';
    document.body.appendChild(input);
    const el = await fixture<DsHelperText>(html`<il-helper-text for="target-inp">hint</il-helper-text>`);
    expect(input.getAttribute('aria-describedby')).to.include(el.id);
    input.remove();
  });
  it('is set in italics with old-style figures', async () => {
    const el = await fixture<DsHelperText>(html`<il-helper-text>Up to 12 characters</il-helper-text>`);
    const s = getComputedStyle(el);
    expect(s.fontStyle).to.equal('italic');
    expect(s.fontVariantNumeric).to.include('oldstyle-nums');
  });
});
