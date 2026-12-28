import { fixture, html, expect } from '@open-wc/testing';
import type { DsPagination } from '../src/ds-pagination/ds-pagination.js';
import '../src/ds-pagination/ds-pagination.js';

describe('hl-pagination', () => {
  it('defaults size to md (reflected) and label to Pagination (not reflected)', async () => {
    const el = await fixture<DsPagination>(html`
      <hl-pagination>
        <a href="#1" aria-current="page">1</a>
        <a href="#2">2</a>
      </hl-pagination>
    `);
    expect(el.size).to.equal('md');
    expect(el.getAttribute('size')).to.equal('md');
    expect(el.label).to.equal('Pagination');
    expect(el.hasAttribute('label')).to.equal(false);

    const nav = el.shadowRoot!.querySelector('nav[part="nav"]')!;
    expect(nav.getAttribute('aria-label')).to.equal('Pagination');
  });

  it('forwards custom label to nav and falls back to Pagination when empty', async () => {
    const el = await fixture<DsPagination>(html`
      <hl-pagination label="Search results">
        <a href="#1">1</a>
      </hl-pagination>
    `);
    const nav = el.shadowRoot!.querySelector('nav[part="nav"]')!;
    expect(nav.getAttribute('aria-label')).to.equal('Search results');

    el.label = '';
    await el.updateComplete;
    expect(nav.getAttribute('aria-label')).to.equal('Pagination');
  });

  it('applies size=sm dimensions and sharp 0px corners on controls', async () => {
    const md = await fixture<DsPagination>(html`
      <hl-pagination><button id="b-md">1</button></hl-pagination>
    `);
    const sm = await fixture<DsPagination>(html`
      <hl-pagination size="sm"><button id="b-sm">1</button></hl-pagination>
    `);
    const mdStyle = getComputedStyle(md.querySelector('#b-md')!);
    const smStyle = getComputedStyle(sm.querySelector('#b-sm')!);
    expect(mdStyle.borderRadius).to.equal('0px');
    expect(mdStyle.minHeight).to.equal('36px');
    expect(smStyle.minHeight).to.equal('28px');
  });

  it('styles active, disabled, aria-disabled, and ellipsis items distinctly', async () => {
    const el = await fixture<DsPagination>(html`
      <hl-pagination>
        <button id="prev" disabled>Prev</button>
        <a id="p1" href="#1" aria-current="page">1</a>
        <a id="p2" href="#2">2</a>
        <span id="gap" aria-hidden="true">…</span>
        <a id="next" href="#3" aria-disabled="true">Next</a>
      </hl-pagination>
    `);
    const prevStyle = getComputedStyle(el.querySelector('#prev')!);
    const p1Style = getComputedStyle(el.querySelector('#p1')!);
    const p2Style = getComputedStyle(el.querySelector('#p2')!);
    const gapStyle = getComputedStyle(el.querySelector('#gap')!);
    const nextStyle = getComputedStyle(el.querySelector('#next')!);

    expect(p1Style.backgroundColor).to.not.equal(p2Style.backgroundColor);
    expect(parseFloat(prevStyle.opacity)).to.be.lessThan(1);
    expect(prevStyle.boxShadow).to.equal('none');
    expect(parseFloat(nextStyle.opacity)).to.be.lessThan(1);
    expect(nextStyle.pointerEvents).to.equal('none');
    expect(gapStyle.pointerEvents).to.equal('none');
  });
});
