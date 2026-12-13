import { fixture, html, expect } from '@open-wc/testing';
import type { DsSlider } from '../src/ds-slider/ds-slider.js';
import '../src/ds-slider/ds-slider.js';

describe('il-slider', () => {
  it('defaults size to md and syncs initial ratio from native range', async () => {
    const el = await fixture<DsSlider>(html`
      <il-slider>
        <label slot="label" for="sl-1">Volume</label>
        <input id="sl-1" type="range" min="0" max="100" value="40" />
        <output slot="value" for="sl-1">40</output>
      </il-slider>
    `);
    expect(el.size).to.equal('md');
    const control = el.shadowRoot!.querySelector<HTMLElement>('.control')!;
    expect(control.style.getPropertyValue('--_r')).to.equal('0.4');
  });

  it('updates ratio on input event and declarative max attribute mutation', async () => {
    const el = await fixture<DsSlider>(html`
      <il-slider>
        <input type="range" aria-label="Level" min="0" max="100" step="10" value="20" />
      </il-slider>
    `);
    const input = el.querySelector<HTMLInputElement>('input')!;
    const control = el.shadowRoot!.querySelector<HTMLElement>('.control')!;
    expect(control.style.getPropertyValue('--_r')).to.equal('0.2');

    input.value = '80';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(control.style.getPropertyValue('--_r')).to.equal('0.8');

    input.setAttribute('max', '160');
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(control.style.getPropertyValue('--_r')).to.equal('0.5');
  });

  it('syncs ratio after form reset', async () => {
    const form = await fixture<HTMLFormElement>(html`
      <form>
        <il-slider>
          <input type="range" aria-label="Gain" min="0" max="100" value="25" />
        </il-slider>
      </form>
    `);
    const el = form.querySelector<DsSlider>('il-slider')!;
    const input = el.querySelector<HTMLInputElement>('input')!;
    const control = el.shadowRoot!.querySelector<HTMLElement>('.control')!;

    input.value = '75';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await el.updateComplete;
    expect(control.style.getPropertyValue('--_r')).to.equal('0.75');

    form.reset();
    await new Promise((r) => setTimeout(r, 10));
    await el.updateComplete;
    expect(control.style.getPropertyValue('--_r')).to.equal('0.25');
  });

  it('renders discrete span ticks when show-ticks is set and suppresses above cap', async () => {
    const el = await fixture<DsSlider>(html`
      <il-slider show-ticks>
        <input type="range" aria-label="Step" min="0" max="10" step="2" value="4" />
      </il-slider>
    `);
    expect(el.shadowRoot!.querySelectorAll('.tick').length).to.equal(6);

    const input = el.querySelector<HTMLInputElement>('input')!;
    input.setAttribute('max', '200');
    input.setAttribute('step', '1');
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.tick').length).to.equal(0);
  });

  it('mirrors thumb direction in RTL', async () => {
    const wrap = await fixture<HTMLDivElement>(html`
      <div dir="rtl" style="width:200px">
        <il-slider>
          <input type="range" aria-label="RTL" min="0" max="100" value="100" />
        </il-slider>
      </div>
    `);
    const el = wrap.querySelector<DsSlider>('il-slider')!;
    const track = el.shadowRoot!.querySelector<HTMLElement>('.track')!.getBoundingClientRect();
    const thumb = el.shadowRoot!.querySelector<HTMLElement>('.thumb')!.getBoundingClientRect();
    const thumbCenter = thumb.left + thumb.width / 2;
    expect(thumbCenter).to.be.lessThan(track.left + track.width / 2);
  });
  it('re-syncs via public sync() after programmatic value write and toggles showTicks cleanly', async () => {
    const el = await fixture<DsSlider>(html`
      <il-slider>
        <input type="range" aria-label="Ctrl" min="0" max="10" step="5" value="0" />
      </il-slider>
    `);
    const input = el.querySelector<HTMLInputElement>('input')!;
    const control = el.shadowRoot!.querySelector<HTMLElement>('.control')!;
    input.value = '10';
    el.sync();
    await el.updateComplete;
    expect(control.style.getPropertyValue('--_r')).to.equal('1');

    el.showTicks = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.tick').length).to.equal(3);
  });
});
