import { fixture, html, expect } from '@open-wc/testing';
import type { DsErrorMessage } from '../src/ds-error-message/ds-error-message.js';
import '../src/ds-error-message/ds-error-message.js';

describe('il-error-message', () => {
  it('renders as inline-block', async () => {
    const el = await fixture<DsErrorMessage>(html`<il-error-message>Error</il-error-message>`);
    expect(getComputedStyle(el).display).to.equal('inline-block');
  });

  it('adds aria-errormessage and aria-invalid to target', async () => {
    const input = document.createElement('input');
    input.id = 'target-err';
    document.body.appendChild(input);
    const el = await fixture<DsErrorMessage>(html`<il-error-message for="target-err">Required</il-error-message>`);
    expect(input.getAttribute('aria-errormessage')).to.include(el.id);
    expect(input.getAttribute('aria-invalid')).to.equal('true');
    input.remove();
  });
  it('prefixes a non-color cue and sets the message in italics', async () => {
    const el = await fixture<DsErrorMessage>(html`<il-error-message>Required</il-error-message>`);
    expect(getComputedStyle(el).fontStyle).to.equal('italic');
    expect(getComputedStyle(el, '::before').content).to.include('×');
  });
});
