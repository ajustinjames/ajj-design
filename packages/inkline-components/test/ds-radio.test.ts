import { fixture, html, expect } from '@open-wc/testing';
import type { DsRadio } from '../src/ds-radio/ds-radio.js';
import '../src/ds-radio/ds-radio.js';

describe('il-radio', () => {
  it('defaults checked to false', async () => {
    const el = await fixture<DsRadio>(html`
      <il-radio><input type="radio" /><label>Option A</label></il-radio>
    `);
    expect(el.checked).to.be.false;
  });

  it('reflects checked from native on connect', async () => {
    const el = await fixture<DsRadio>(html`
      <il-radio><input type="radio" checked /><label>Option A</label></il-radio>
    `);
    expect(el.checked).to.be.true;
  });

  it('updates checked on native change event', async () => {
    const el = await fixture<DsRadio>(html`
      <il-radio><input type="radio" /><label>Option A</label></il-radio>
    `);
    const native = el.querySelector<HTMLInputElement>('input')!;
    native.checked = true;
    native.dispatchEvent(new Event('change', { bubbles: true }));
    await el.updateComplete;
    expect(el.checked).to.be.true;
  });

  it('shows a visible focus outline on the indicator when the slotted input is focused', async () => {
    const el = await fixture<DsRadio>(html`
      <il-radio><input type="radio" /><label>Option A</label></il-radio>
    `);
    const native = el.querySelector<HTMLInputElement>('input')!;
    native.focus();
    await el.updateComplete;
    const indicator = el.shadowRoot!.querySelector<HTMLElement>('.indicator')!;
    const computed = getComputedStyle(indicator);
    expect(computed.outlineStyle).to.equal('solid');
    expect(computed.outlineWidth).to.not.equal('0px');
  });

  it('clears the indicator when another radio in the group is selected', async () => {
    const group = await fixture<HTMLDivElement>(html`
      <div>
        <il-radio><input type="radio" name="edition" id="print" /><label for="print">Print edition</label></il-radio>
        <il-radio><input type="radio" name="edition" id="digital" /><label for="digital">Digital edition</label></il-radio>
      </div>
    `);
    const [print, digital] = group.querySelectorAll<DsRadio>('il-radio');
    print.querySelector('input')!.click();
    await print.updateComplete;
    expect(print.checked).to.be.true;

    digital.querySelector('input')!.click();
    await Promise.all([print.updateComplete, digital.updateComplete]);
    expect(digital.checked).to.be.true;
    expect(print.checked).to.be.false;
    expect(print.hasAttribute('checked')).to.be.false;
  });

  it('tracks an input appended after connect', async () => {
    const el = await fixture<DsRadio>(html`<il-radio></il-radio>`);
    const native = document.createElement('input');
    native.type = 'radio';
    el.append(native);
    native.click();
    await el.updateComplete;
    expect(el.checked).to.be.true;
  });

  it('syncs from a replacement input when the slotted input changes', async () => {
    const el = await fixture<DsRadio>(html`<il-radio><input type="radio" /></il-radio>`);
    const replacement = document.createElement('input');
    replacement.type = 'radio';
    replacement.checked = true;
    el.querySelector('input')!.replaceWith(replacement);
    await new Promise(r => setTimeout(r));
    await el.updateComplete;
    expect(el.checked).to.be.true;
  });

  it('moves the indicator back to the default radio on form reset', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <il-radio><input type="radio" name="r" value="a" checked /></il-radio>
        <il-radio><input type="radio" name="r" value="b" /></il-radio>
      </form>
    `);
    const [a, b] = form.querySelectorAll<DsRadio>('il-radio');
    b.querySelector('input')!.click();
    await Promise.all([a.updateComplete, b.updateComplete]);
    expect([a.checked, b.checked]).to.deep.equal([false, true]);

    form.reset();
    await new Promise(r => setTimeout(r));
    await Promise.all([a.updateComplete, b.updateComplete]);
    expect([a.checked, b.checked]).to.deep.equal([true, false]);
  });

  it('syncs after a reset triggered by a reset button', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <il-radio><input type="radio" name="r2" value="a" checked /></il-radio>
        <il-radio><input type="radio" name="r2" value="b" /></il-radio>
        <button type="reset">Reset</button>
      </form>
    `);
    const [a, b] = form.querySelectorAll<DsRadio>('il-radio');
    b.querySelector('input')!.click();
    form.querySelector('button')!.click();
    await new Promise(r => setTimeout(r));
    await Promise.all([a.updateComplete, b.updateComplete]);
    expect([a.checked, b.checked]).to.deep.equal([true, false]);
  });

  it('is already in sync when change handlers on the host and form run', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <il-radio><input type="radio" name="r3" value="a" checked /></il-radio>
        <il-radio><input type="radio" name="r3" value="b" /></il-radio>
      </form>
    `);
    const [a, b] = form.querySelectorAll<DsRadio>('il-radio');
    const seen: Record<string, boolean[]> = {};
    b.addEventListener('change', () => { seen.host = [a.checked, b.checked]; });
    form.addEventListener('change', () => { seen.form = [a.checked, b.checked]; });
    b.querySelector('input')!.click();
    expect(seen.host).to.deep.equal([false, true]);
    expect(seen.form).to.deep.equal([false, true]);
  });

  it('syncs on reset even when the form stops its propagation', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <il-radio><input type="radio" name="r4" value="a" checked /></il-radio>
        <il-radio><input type="radio" name="r4" value="b" /></il-radio>
      </form>
    `);
    form.addEventListener('reset', e => e.stopPropagation());
    const [a, b] = form.querySelectorAll<DsRadio>('il-radio');
    b.querySelector('input')!.click();
    form.reset();
    await new Promise(r => setTimeout(r));
    expect([a.checked, b.checked]).to.deep.equal([true, false]);
  });
});
