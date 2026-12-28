import { fixture, html, expect, oneEvent } from '@open-wc/testing';
import type { DsDialog } from '../src/ds-dialog/ds-dialog.js';
import '../src/ds-dialog/ds-dialog.js';

describe('hl-dialog', () => {
  it('is closed by default with size md', async () => {
    const el = await fixture<DsDialog>(html`
      <hl-dialog>
        <span slot="header">Confirm</span>
        <p>Proceed with action?</p>
      </hl-dialog>
    `);
    expect(el.open).to.equal(false);
    expect(el.size).to.equal('md');
    expect(el.shadowRoot!.querySelector('dialog')!.open).to.equal(false);
  });

  it('opens via showModal(), reflects open, closes with returnValue, and re-dispatches close', async () => {
    const el = await fixture<DsDialog>(html`
      <hl-dialog>
        <span slot="header">Delete item</span>
        <p>Are you sure?</p>
      </hl-dialog>
    `);
    el.showModal();
    await el.updateComplete;
    expect(el.open).to.equal(true);
    expect(el.hasAttribute('open')).to.equal(true);
    expect(el.shadowRoot!.querySelector('dialog')!.matches(':modal')).to.equal(true);

    const closePromise = oneEvent(el, 'close');
    el.close('confirmed');
    await closePromise;
    await el.updateComplete;
    expect(el.open).to.equal(false);
    expect(el.returnValue).to.equal('confirmed');
  });

  it('supports showModal() immediately after append before first update', async () => {
    const el = document.createElement('hl-dialog') as DsDialog;
    el.setAttribute('label', 'Immediate');
    document.body.appendChild(el);
    try {
      el.showModal();
      expect(el.open).to.equal(true);
      expect(el.shadowRoot!.querySelector('dialog')!.open).to.equal(true);
    } finally {
      el.close();
      el.remove();
    }
  });

  it('closes and preserves returnValue when a slotted form[method="dialog"] submits', async () => {
    const el = await fixture<DsDialog>(html`
      <hl-dialog>
        <span slot="header">Form</span>
        <form method="dialog" id="dlg-form">
          <button type="submit" value="yes">Yes</button>
        </form>
      </hl-dialog>
    `);
    el.showModal();
    const btn = el.querySelector<HTMLButtonElement>('button[value="yes"]')!;
    btn.click();
    await el.updateComplete;
    expect(el.open).to.equal(false);
    expect(el.returnValue).to.equal('yes');
  });

  it('forwards cancelable cancel event', async () => {
    const el = await fixture<DsDialog>(html`<hl-dialog label="Cancelable"><p>Body</p></hl-dialog>`);
    el.showModal();
    let canceled = false;
    el.addEventListener('cancel', (e) => {
      canceled = true;
      e.preventDefault();
    });
    const inner = el.shadowRoot!.querySelector('dialog')!;
    const cancelEv = new Event('cancel', { cancelable: true });
    inner.dispatchEvent(cancelEv);
    expect(canceled).to.equal(true);
    expect(cancelEv.defaultPrevented).to.equal(true);
    el.close();
  });

  it('hides empty header and footer containers and closes inner dialog on disconnect', async () => {
    const el = await fixture<DsDialog>(html`<hl-dialog label="Body only"><p>Just body</p></hl-dialog>`);
    expect(el.shadowRoot!.querySelector('header')!.hidden).to.equal(true);
    expect(el.shadowRoot!.querySelector('footer')!.hidden).to.equal(true);

    el.showModal();
    const inner = el.shadowRoot!.querySelector('dialog')!;
    el.remove();
    expect(inner.open).to.equal(false);
  });

  it('closes only the inner dialog when a nested form[method="dialog"] submits', async () => {
    const outer = await fixture<DsDialog>(html`
      <hl-dialog label="Outer">
        <hl-dialog id="inner" label="Inner">
          <form method="dialog">
            <button type="submit" value="inner-ok">Confirm</button>
          </form>
        </hl-dialog>
      </hl-dialog>
    `);
    const inner = outer.querySelector<DsDialog>('#inner')!;
    outer.showModal();
    inner.showModal();
    inner.querySelector<HTMLButtonElement>('button')!.click();
    await inner.updateComplete;
    await outer.updateComplete;
    expect(inner.open).to.equal(false);
    expect(inner.returnValue).to.equal('inner-ok');
    expect(outer.open).to.equal(true);
    expect(outer.shadowRoot!.querySelector('dialog')!.open).to.equal(true);
    outer.close();
  });

  it('stays open when close() is immediately followed by showModal()', async () => {
    const el = await fixture<DsDialog>(html`<hl-dialog label="Reopen"><p>Body</p></hl-dialog>`);
    el.showModal();
    el.close();
    el.showModal();
    await new Promise((r) => setTimeout(r, 20));
    await el.updateComplete;
    expect(el.open).to.equal(true);
    expect(el.shadowRoot!.querySelector('dialog')!.open).to.equal(true);
    el.close();
  });

  it('forwards host aria-label to shadow dialog and preserves early returnValue', async () => {
    const el = document.createElement('hl-dialog') as DsDialog;
    el.setAttribute('aria-label', 'Host label');
    document.body.appendChild(el);
    try {
      el.returnValue = 'preset';
      await el.updateComplete;
      expect(el.returnValue).to.equal('preset');
      expect(el.shadowRoot!.querySelector('dialog')!.getAttribute('aria-label')).to.equal('Host label');
    } finally {
      el.remove();
    }
  });
});
