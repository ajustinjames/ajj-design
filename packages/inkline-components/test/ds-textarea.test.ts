import { fixture, html, expect } from '@open-wc/testing';
import type { DsTextarea } from '../src/ds-textarea/ds-textarea.js';
import '../src/ds-textarea/ds-textarea.js';

describe('il-textarea', () => {
  it('defaults state to default and resize to vertical', async () => {
    const el = await fixture<DsTextarea>(html`<il-textarea><textarea aria-label="notes"></textarea></il-textarea>`);
    expect(el.state).to.equal('default');
    expect(el.resize).to.equal('vertical');
    expect(el.disabled).to.equal(false);
    expect(el.getAttribute('resize')).to.equal('vertical');
  });

  it('reflects state, resize, and disabled attributes', async () => {
    const el = await fixture<DsTextarea>(html`
      <il-textarea state="error" resize="none" disabled>
        <textarea disabled aria-label="notes"></textarea>
      </il-textarea>
    `);
    expect(el.getAttribute('state')).to.equal('error');
    expect(el.getAttribute('resize')).to.equal('none');
    expect(el.hasAttribute('disabled')).to.equal(true);
  });

  it('enforces resize="none" even when a global stylesheet sets textarea { resize: vertical }', async () => {
    const style = document.createElement('style');
    style.textContent = 'textarea { resize: vertical; }';
    document.head.appendChild(style);
    try {
      const el = await fixture<DsTextarea>(html`<il-textarea resize="none"><textarea aria-label="notes"></textarea></il-textarea>`);
      const ta = el.querySelector('textarea')!;
      expect(getComputedStyle(ta).resize).to.equal('none');
      el.resize = 'both';
      await el.updateComplete;
      expect(getComputedStyle(ta).resize).to.equal('both');
    } finally {
      style.remove();
    }
  });

  it('wires label-for both on connect and when children are appended after connect', async () => {
    const el = await fixture<DsTextarea>(html`<il-textarea label-for="late-notes"></il-textarea>`);
    const label = document.createElement('label');
    label.slot = 'label';
    label.textContent = 'Notes';
    const ta = document.createElement('textarea');
    el.append(label, ta);
    await el.updateComplete;
    expect(label.getAttribute('for')).to.equal('late-notes');
    expect(ta.id).to.equal('late-notes');
  });
});
