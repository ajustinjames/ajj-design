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

  it('restores the previous aria-invalid when the last error is removed', async () => {
    const container = await fixture<HTMLDivElement>(html`
      <div>
        <input id="target-err2" aria-invalid="false" />
        <il-error-message for="target-err2">Required</il-error-message>
        <il-error-message for="target-err2">Too short</il-error-message>
      </div>
    `);
    const input = container.querySelector<HTMLInputElement>('input')!;
    const [first, second] = container.querySelectorAll<DsErrorMessage>('il-error-message');
    expect(input.getAttribute('aria-invalid')).to.equal('true');

    first.remove();
    expect(input.getAttribute('aria-invalid')).to.equal('true');
    second.remove();
    expect(input.getAttribute('aria-invalid')).to.equal('false');
    expect(input.hasAttribute('aria-errormessage')).to.be.false;
  });

  it('removes aria-invalid it added when the error is removed', async () => {
    const container = await fixture<HTMLDivElement>(html`
      <div>
        <input id="target-err3" />
        <il-error-message for="target-err3">Required</il-error-message>
      </div>
    `);
    const input = container.querySelector<HTMLInputElement>('input')!;
    container.querySelector('il-error-message')!.remove();
    expect(input.hasAttribute('aria-invalid')).to.be.false;
  });
});
