import { fixture, html, expect } from '@open-wc/testing';
import type { DsToggle } from '../src/ds-toggle/ds-toggle.js';
import '../src/ds-toggle/ds-toggle.js';

describe('il-toggle', () => {
  it('defaults checked to false', async () => {
    const el = await fixture<DsToggle>(html`
      <il-toggle><input type="checkbox" /></il-toggle>
    `);
    expect(el.checked).to.be.false;
  });

  it('reflects checked from native on connect', async () => {
    const el = await fixture<DsToggle>(html`
      <il-toggle><input type="checkbox" checked /></il-toggle>
    `);
    expect(el.checked).to.be.true;
    expect(el.hasAttribute('checked')).to.be.true;
  });

  it('delivers exactly one change event per click to host and form listeners', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form><il-toggle><input type="checkbox" /></il-toggle></form>
    `);
    const el = form.querySelector<DsToggle>('il-toggle')!;
    let onHost = 0;
    let onForm = 0;
    el.addEventListener('change', () => { onHost++; });
    form.addEventListener('change', () => { onForm++; });
    el.querySelector('input')!.click();
    await el.updateComplete;
    expect(onHost).to.equal(1);
    expect(onForm).to.equal(1);
    expect(el.checked).to.be.true;
  });

  it('adds role=switch to slotted input if missing', async () => {
    const el = await fixture<DsToggle>(html`
      <il-toggle><input type="checkbox" /></il-toggle>
    `);
    const native = el.querySelector<HTMLInputElement>('input')!;
    expect(native.getAttribute('role')).to.equal('switch');
  });

  it('shows a visible focus outline on the track when the slotted input is focused', async () => {
    const el = await fixture<DsToggle>(html`
      <il-toggle><input type="checkbox" /></il-toggle>
    `);
    const native = el.querySelector<HTMLInputElement>('input')!;
    native.focus();
    await el.updateComplete;
    const track = el.shadowRoot!.querySelector<HTMLElement>('.track')!;
    const computed = getComputedStyle(track);
    expect(computed.outlineStyle).to.equal('solid');
    expect(computed.outlineWidth).to.not.equal('0px');
  });

  it('gives an input appended after connect the switch role and tracks it', async () => {
    const el = await fixture<DsToggle>(html`<il-toggle></il-toggle>`);
    const native = document.createElement('input');
    native.type = 'checkbox';
    el.append(native);
    await new Promise(r => setTimeout(r));
    expect(native.getAttribute('role')).to.equal('switch');
    native.click();
    await el.updateComplete;
    expect(el.checked).to.be.true;
  });

  it('gives a replacement input the switch role and tracks it', async () => {
    const el = await fixture<DsToggle>(html`<il-toggle><input type="checkbox" /></il-toggle>`);
    const replacement = document.createElement('input');
    replacement.type = 'checkbox';
    replacement.checked = true;
    el.querySelector('input')!.replaceWith(replacement);
    await new Promise(r => setTimeout(r));
    await el.updateComplete;
    expect(replacement.getAttribute('role')).to.equal('switch');
    expect(el.checked).to.be.true;
    replacement.click();
    await el.updateComplete;
    expect(el.checked).to.be.false;
  });

  it('follows the input back to its default on form reset', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form><il-toggle><input type="checkbox" /></il-toggle></form>
    `);
    const el = form.querySelector<DsToggle>('il-toggle')!;
    el.querySelector('input')!.click();
    await el.updateComplete;
    expect(el.checked).to.be.true;
    form.reset();
    await new Promise(r => setTimeout(r));
    await el.updateComplete;
    expect(el.checked).to.be.false;
  });

  it('is already in sync when change handlers on the host and form run', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form><il-toggle><input type="checkbox" /></il-toggle></form>
    `);
    const el = form.querySelector<DsToggle>('il-toggle')!;
    const seen: Record<string, boolean> = {};
    el.addEventListener('change', () => { seen.host = el.checked; });
    form.addEventListener('change', () => { seen.form = el.checked; });
    el.querySelector('input')!.click();
    expect(seen).to.deep.equal({ host: true, form: true });
  });

  it('syncs on reset even when the form stops its propagation', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form><il-toggle><input type="checkbox" /></il-toggle></form>
    `);
    form.addEventListener('reset', e => e.stopPropagation());
    const el = form.querySelector<DsToggle>('il-toggle')!;
    el.querySelector('input')!.click();
    form.reset();
    await new Promise(r => setTimeout(r));
    expect(el.checked).to.be.false;
  });

  it('ignores change events from unrelated controls', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <il-toggle><input type="checkbox" /></il-toggle>
        <select aria-label="s"><option>a</option><option>b</option></select>
      </form>
    `);
    const el = form.querySelector<DsToggle>('il-toggle')!;
    // Count the controller's lookups of the slotted input.
    let lookups = 0;
    const original = el.querySelector.bind(el);
    el.querySelector = ((sel: string) => { lookups++; return original(sel); }) as typeof el.querySelector;
    form.querySelector('select')!.dispatchEvent(new Event('change', { bubbles: true }));
    expect(lookups).to.equal(0);
  });
});
