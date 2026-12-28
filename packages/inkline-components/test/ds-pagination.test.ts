import { fixture, html, expect } from '@open-wc/testing';
import type { DsPagination } from '../src/ds-pagination/ds-pagination.js';
import '../src/ds-pagination/ds-pagination.js';

describe('il-pagination', () => {
  it('defaults size to md (reflected) and label to Pagination (not reflected)', async () => {
    const el = await fixture<DsPagination>(html`
      <il-pagination>
        <a href="#1" aria-current="page">1</a>
        <a href="#2">2</a>
      </il-pagination>
    `);
    expect(el.size).to.equal('md');
    expect(el.getAttribute('size')).to.equal('md');
    expect(el.label).to.equal('Pagination');
    expect(el.hasAttribute('label')).to.equal(false);

    const nav = el.shadowRoot!.querySelector('nav[part="nav"]')!;
    expect(nav.getAttribute('aria-label')).to.equal('Pagination');
  });

  it('forwards custom label to nav aria-label and falls back to Pagination when empty', async () => {
    const el = await fixture<DsPagination>(html`
      <il-pagination label="Archive pages">
        <a href="#1">1</a>
      </il-pagination>
    `);
    const nav = el.shadowRoot!.querySelector('nav[part="nav"]')!;
    expect(nav.getAttribute('aria-label')).to.equal('Archive pages');

    el.label = '';
    await el.updateComplete;
    expect(nav.getAttribute('aria-label')).to.equal('Pagination');
  });

  it('applies small caps, lining tabular figures, active bottom border, and zero shadow', async () => {
    const el = await fixture<DsPagination>(html`
      <il-pagination>
        <button type="button" disabled>Prev</button>
        <a href="#1" aria-current="page">1</a>
        <a href="#2">2</a>
        <span>…</span>
        <button type="button" aria-disabled="true">Next</button>
      </il-pagination>
    `);
    const active = el.querySelector<HTMLAnchorElement>('[aria-current="page"]')!;
    const inactive = el.querySelector<HTMLAnchorElement>('a[href="#2"]')!;
    const disabledBtn = el.querySelector<HTMLButtonElement>('button[disabled]')!;
    const ariaDisabledBtn = el.querySelector<HTMLButtonElement>('button[aria-disabled="true"]')!;
    const ellipsis = el.querySelector<HTMLSpanElement>('span')!;

    const activeStyle = getComputedStyle(active);
    expect(activeStyle.fontVariantCaps).to.equal('all-small-caps');
    expect(activeStyle.textTransform).to.equal('none');
    expect(activeStyle.fontVariantNumeric).to.include('lining-nums');
    expect(activeStyle.fontVariantNumeric).to.include('tabular-nums');
    expect(activeStyle.borderTopLeftRadius).to.equal('0px');
    expect(activeStyle.boxShadow).to.equal('none');
    expect(activeStyle.borderBottomWidth).to.equal('2px');
    expect(activeStyle.borderBottomColor).to.not.equal('rgba(0, 0, 0, 0)');

    expect(getComputedStyle(inactive).borderBottomColor).to.equal('rgba(0, 0, 0, 0)');
    expect(getComputedStyle(disabledBtn).pointerEvents).to.equal('none');
    expect(getComputedStyle(ariaDisabledBtn).pointerEvents).to.equal('none');

    const ellipsisStyle = getComputedStyle(ellipsis);
    expect(ellipsisStyle.pointerEvents).to.equal('none');
    expect(ellipsisStyle.fontVariantNumeric).to.include('lining-nums');
    expect(ellipsisStyle.fontVariantNumeric).to.include('tabular-nums');
  });

  it('uses smaller item sizing when size is sm', async () => {
    const md = await fixture<DsPagination>(html`<il-pagination><a href="#1">1</a></il-pagination>`);
    const sm = await fixture<DsPagination>(html`<il-pagination size="sm"><a href="#1">1</a></il-pagination>`);
    const mdH = parseFloat(getComputedStyle(md.querySelector('a')!).minHeight);
    const smH = parseFloat(getComputedStyle(sm.querySelector('a')!).minHeight);
    expect(smH).to.be.lessThan(mdH);
  });
});
