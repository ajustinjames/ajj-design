import { fixture, html, expect } from '@open-wc/testing';
import type { DsCheckbox } from '../src/ds-checkbox/ds-checkbox.js';
import '../src/ds-checkbox/ds-checkbox.js';

describe('il-checkbox', () => {
  it('defaults checked to false', async () => {
    const el = await fixture<DsCheckbox>(html`
      <il-checkbox><input type="checkbox" /><label>Option</label></il-checkbox>
    `);
    expect(el.checked).to.be.false;
  });

  it('reflects checked from slotted native on connect', async () => {
    const el = await fixture<DsCheckbox>(html`
      <il-checkbox><input type="checkbox" checked /><label>Option</label></il-checkbox>
    `);
    expect(el.checked).to.be.true;
    expect(el.hasAttribute('checked')).to.be.true;
  });

  it('updates checked on native change event', async () => {
    const el = await fixture<DsCheckbox>(html`
      <il-checkbox><input id="cb" type="checkbox" /><label>Option</label></il-checkbox>
    `);
    const native = el.querySelector<HTMLInputElement>('input')!;
    native.checked = true;
    native.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
    expect(el.checked).to.be.true;
  });

  it('defaults disabled to false', async () => {
    const el = await fixture<DsCheckbox>(html`
      <il-checkbox><input type="checkbox" /></il-checkbox>
    `);
    expect(el.disabled).to.be.false;
  });

  it('reflects indeterminate from slotted native on connect', async () => {
    const el = await fixture<DsCheckbox>(html`
      <il-checkbox><input id="cb" type="checkbox" .indeterminate=${true} /><label>Option</label></il-checkbox>
    `);
    expect(el.indeterminate).to.be.true;
    expect(el.hasAttribute('indeterminate')).to.be.true;
  });

  it('updates indeterminate on native change event', async () => {
    const el = await fixture<DsCheckbox>(html`
      <il-checkbox><input id="cb" type="checkbox" /><label>Option</label></il-checkbox>
    `);
    const native = el.querySelector<HTMLInputElement>('input')!;
    native.indeterminate = true;
    native.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
    expect(el.indeterminate).to.be.true;
  });

  it('shows a visible focus outline on the indicator when the slotted input is focused', async () => {
    const el = await fixture<DsCheckbox>(html`
      <il-checkbox><input id="cb" type="checkbox" /><label>Option</label></il-checkbox>
    `);
    const native = el.querySelector<HTMLInputElement>('input')!;
    native.focus();
    await el.updateComplete;
    const indicator = el.shadowRoot!.querySelector<HTMLElement>('.indicator')!;
    const computed = getComputedStyle(indicator);
    expect(computed.outlineStyle).to.equal('solid');
    expect(computed.outlineWidth).to.not.equal('0px');
  });

  it('tracks an input appended after connect', async () => {
    const el = await fixture<DsCheckbox>(html`<il-checkbox></il-checkbox>`);
    const native = document.createElement('input');
    native.type = 'checkbox';
    el.append(native);
    native.click();
    await el.updateComplete;
    expect(el.checked).to.be.true;
  });

  it('stays wired to a replacement input', async () => {
    const el = await fixture<DsCheckbox>(html`<il-checkbox><input type="checkbox" /></il-checkbox>`);
    const replacement = document.createElement('input');
    replacement.type = 'checkbox';
    replacement.checked = true;
    el.querySelector('input')!.replaceWith(replacement);
    await new Promise(r => setTimeout(r));
    await el.updateComplete;
    expect(el.checked).to.be.true;

    replacement.click();
    await el.updateComplete;
    expect(el.checked).to.be.false;
  });

  it('follows the input back to its default on form reset', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form><il-checkbox><input type="checkbox" checked /></il-checkbox></form>
    `);
    const el = form.querySelector<DsCheckbox>('il-checkbox')!;
    el.querySelector('input')!.click();
    await el.updateComplete;
    expect(el.checked).to.be.false;
    form.reset();
    await new Promise(r => setTimeout(r));
    await el.updateComplete;
    expect(el.checked).to.be.true;
  });

  it('is already in sync when change handlers on the host and form run', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form><il-checkbox><input type="checkbox" /></il-checkbox></form>
    `);
    const el = form.querySelector<DsCheckbox>('il-checkbox')!;
    const seen: Record<string, boolean> = {};
    el.addEventListener('change', () => { seen.host = el.checked; });
    form.addEventListener('change', () => { seen.form = el.checked; });
    el.querySelector('input')!.click();
    expect(seen).to.deep.equal({ host: true, form: true });
  });

  it('syncs on reset even when the form stops its propagation', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form><il-checkbox><input type="checkbox" checked /></il-checkbox></form>
    `);
    form.addEventListener('reset', e => e.stopPropagation());
    const el = form.querySelector<DsCheckbox>('il-checkbox')!;
    el.querySelector('input')!.click();
    form.reset();
    await new Promise(r => setTimeout(r));
    expect(el.checked).to.be.true;
  });

  it('ignores change events from unrelated controls', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <il-checkbox><input type="checkbox" /></il-checkbox>
        <select aria-label="s"><option>a</option><option>b</option></select>
      </form>
    `);
    const el = form.querySelector<DsCheckbox>('il-checkbox')!;
    // Count the controller's lookups of the slotted input.
    let lookups = 0;
    const original = el.querySelector.bind(el);
    el.querySelector = ((sel: string) => { lookups++; return original(sel); }) as typeof el.querySelector;
    form.querySelector('select')!.dispatchEvent(new Event('change', { bubbles: true }));
    expect(lookups).to.equal(0);
  });
});
