import { fixture, html, expect } from '@open-wc/testing';
import type { DsBreadcrumb } from '../src/ds-breadcrumb/ds-breadcrumb.js';
import '../src/ds-breadcrumb/ds-breadcrumb.js';

describe('il-breadcrumb', () => {
  it('renders a nav with aria-label=breadcrumb', async () => {
    const el = await fixture<DsBreadcrumb>(html`
      <il-breadcrumb>
        <li><a href="/">Home</a></li>
        <li><a href="/docs">Docs</a></li>
        <li>Current</li>
      </il-breadcrumb>
    `);
    const nav = el.shadowRoot!.querySelector('nav')!;
    expect(nav.getAttribute('aria-label')).to.equal('breadcrumb');
  });

  it('renders slotted li items', async () => {
    const el = await fixture<DsBreadcrumb>(html`
      <il-breadcrumb>
        <li id="item1"><a href="/">Home</a></li>
        <li id="item2">Current</li>
      </il-breadcrumb>
    `);
    expect(el.querySelector('#item1')).to.exist;
    expect(el.querySelector('#item2')).to.exist;
  });
  it('separates items with an aria-hidden guillemet', async () => {
    const el = await fixture<DsBreadcrumb>(html`
      <il-breadcrumb>
        <li><a href="/">Home</a></li>
        <li>Section</li>
      </il-breadcrumb>
    `);
    await el.updateComplete;
    const sep = el.shadowRoot!.querySelector('.sep')!;
    expect(sep.textContent).to.equal('›');
    expect(sep.getAttribute('aria-hidden')).to.equal('true');
  });
});
