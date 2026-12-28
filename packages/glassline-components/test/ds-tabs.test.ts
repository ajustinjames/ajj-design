import { fixture, html, expect } from '@open-wc/testing';
import type { DsTabs } from '../src/ds-tabs/ds-tabs.js';
import '../src/ds-tabs/ds-tabs.js';

describe('gl-tabs', () => {
  it('defaults variant to line and size to md, and forwards label to shadow tablist', async () => {
    const el = await fixture<DsTabs>(html`
      <gl-tabs label="Sections">
        <button slot="tab" role="tab" id="t1" aria-selected="true" aria-controls="p1">Overview</button>
        <button slot="tab" role="tab" id="t2" aria-selected="false" aria-controls="p2" tabindex="-1">Specs</button>
        <div role="tabpanel" id="p1" aria-labelledby="t1">Overview content</div>
        <div role="tabpanel" id="p2" aria-labelledby="t2" hidden>Specs content</div>
      </gl-tabs>
    `);
    expect(el.variant).to.equal('line');
    expect(el.size).to.equal('md');
    const tablist = el.shadowRoot!.querySelector('[role="tablist"]')!;
    expect(tablist.getAttribute('aria-label')).to.equal('Sections');
  });

  it('keeps [hidden] tabpanels hidden (display: none)', async () => {
    const el = await fixture<DsTabs>(html`
      <gl-tabs label="Panels">
        <button slot="tab" role="tab" aria-selected="true">One</button>
        <button slot="tab" role="tab" aria-selected="false">Two</button>
        <div role="tabpanel" id="vis">Visible</div>
        <div role="tabpanel" id="hid" hidden>Hidden</div>
      </gl-tabs>
    `);
    expect(getComputedStyle(el.querySelector('#vis')!).display).to.equal('block');
    expect(getComputedStyle(el.querySelector('#hid')!).display).to.equal('none');
  });

  it('moves focus across enabled tabs with ArrowRight/ArrowLeft/Home/End without mutating aria-selected', async () => {
    const el = await fixture<DsTabs>(html`
      <gl-tabs label="Nav">
        <button slot="tab" role="tab" id="tab-a" aria-selected="true">A</button>
        <button slot="tab" role="tab" id="tab-b" disabled aria-selected="false">B</button>
        <button slot="tab" role="tab" id="tab-c" aria-selected="false" tabindex="-1">C</button>
        <div role="tabpanel">Body</div>
      </gl-tabs>
    `);
    const tabA = el.querySelector<HTMLButtonElement>('#tab-a')!;
    const tabC = el.querySelector<HTMLButtonElement>('#tab-c')!;
    tabA.focus();
    tabA.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, composed: true }));
    expect(document.activeElement).to.equal(tabC);
    expect(tabA.getAttribute('aria-selected')).to.equal('true');
    expect(tabC.getAttribute('aria-selected')).to.equal('false');

    tabC.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, composed: true }));
    expect(document.activeElement).to.equal(tabA);

    tabA.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, composed: true }));
    expect(document.activeElement).to.equal(tabC);
  });

  it('reverses arrow keys in RTL', async () => {
    const wrap = await fixture<HTMLDivElement>(html`
      <div dir="rtl">
        <gl-tabs label="RTL">
          <button slot="tab" role="tab" id="rt1" aria-selected="true">First</button>
          <button slot="tab" role="tab" id="rt2" aria-selected="false" tabindex="-1">Second</button>
          <div role="tabpanel">Body</div>
        </gl-tabs>
      </div>
    `);
    const t1 = wrap.querySelector<HTMLButtonElement>('#rt1')!;
    const t2 = wrap.querySelector<HTMLButtonElement>('#rt2')!;
    t1.focus();
    t1.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, composed: true }));
    expect(document.activeElement).to.equal(t2);
  });
});
