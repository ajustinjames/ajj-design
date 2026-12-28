import { fixture, html, expect } from '@open-wc/testing';
import type { DsPagination } from '../src/ds-pagination/ds-pagination.js';
import '../src/ds-pagination/ds-pagination.js';

describe('gl-pagination', () => {
  it('defaults size to md (reflected) and label to Pagination (not reflected)', async () => {
    const el = await fixture<DsPagination>(html`
      <gl-pagination>
        <button type="button" disabled>Prev</button>
        <a href="#1" aria-current="page">1</a>
        <a href="#2">2</a>
        <span>…</span>
        <a href="#10">10</a>
        <button type="button">Next</button>
      </gl-pagination>
    `);
    expect(el.size).to.equal('md');
    expect(el.getAttribute('size')).to.equal('md');
    expect(el.label).to.equal('Pagination');
    expect(el.hasAttribute('label')).to.equal(false);

    const nav = el.shadowRoot!.querySelector('nav[part="nav"]')!;
    expect(nav).to.exist;
    expect(nav.getAttribute('aria-label')).to.equal('Pagination');
  });

  it('forwards custom label to shadow nav and falls back when empty', async () => {
    const el = await fixture<DsPagination>(html`
      <gl-pagination label="Search results pages" size="sm">
        <a href="#1" aria-current="page">1</a>
        <a href="#2">2</a>
      </gl-pagination>
    `);
    expect(el.size).to.equal('sm');
    expect(el.getAttribute('size')).to.equal('sm');

    const nav = el.shadowRoot!.querySelector('nav[part="nav"]')!;
    expect(nav.getAttribute('aria-label')).to.equal('Search results pages');

    el.label = '';
    await el.updateComplete;
    expect(nav.getAttribute('aria-label')).to.equal('Pagination');
  });

  it('styles active page with AA contrast, dims disabled items, and guards hover against overriding focus-visible', async () => {
    const el = await fixture<DsPagination>(html`
      <gl-pagination>
        <button type="button" disabled>Prev</button>
        <a href="#1" aria-current="page">1</a>
        <a href="#2">2</a>
      </gl-pagination>
    `);
    const prev = el.querySelector<HTMLButtonElement>('button')!;
    const active = el.querySelector<HTMLAnchorElement>('[aria-current="page"]')!;
    expect(parseFloat(getComputedStyle(prev).opacity)).to.be.lessThan(0.6);
    expect(getComputedStyle(active).backgroundColor).to.equal('rgb(0, 96, 223)');
    expect(getComputedStyle(active).color).to.equal('rgb(255, 255, 255)');

    const cssText = (el.constructor as typeof DsPagination).elementStyles.map((s) => s.cssText).join('\n');
    expect(cssText).to.include(':not(:focus-visible)');
  });
});
