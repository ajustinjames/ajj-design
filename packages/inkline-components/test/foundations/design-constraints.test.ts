import { fixture, html, expect } from '@open-wc/testing';
import type { CSSResult, CSSResultGroup } from 'lit';
import * as components from '../../src/index.js';

// Inkline's manifesto, checked against computed styles: rules instead of
// shadows, no gradients, square corners (radios are the one round control),
// and small caps instead of uppercase for labels and metadata.

const stylesOf = (el: Element): CSSStyleDeclaration[] => {
  const nodes = [el, ...Array.from(el.shadowRoot?.querySelectorAll('*') ?? [])];
  return nodes.map(n => getComputedStyle(n));
};

describe('inkline design constraints', () => {
  const samples = () => html`
    <div>
      <il-btn variant="default"><button>Default</button></il-btn>
      <il-btn variant="primary"><button>Primary</button></il-btn>
      <il-btn variant="ghost"><button>Ghost</button></il-btn>
      <il-card elevation="1">One</il-card>
      <il-card elevation="2">Two</il-card>
      <il-card elevation="3" interactive>Three</il-card>
      <il-input><input aria-label="x" /></il-input>
      <il-select><select aria-label="y"><option>A</option></select></il-select>
      <il-checkbox checked><input type="checkbox" checked aria-label="c" /></il-checkbox>
      <il-toggle checked><input type="checkbox" checked aria-label="t" /></il-toggle>
      <il-badge>Badge</il-badge>
      <il-tag>Tag</il-tag>
      <il-code>const a = 1;</il-code>
      <il-alert tone="error"><span slot="header">Note</span>Body</il-alert>
      <il-avatar initials="AJ"></il-avatar>
      <il-progress value="40"></il-progress>
      <il-label>Label</il-label>
      <il-textarea label-for="dc-ta"><label slot="label">Notes</label><textarea id="dc-ta"></textarea></il-textarea>
      <il-slider show-ticks><label slot="label" for="dc-sl">Level</label><input id="dc-sl" type="range" min="0" max="10" step="2" value="4" /><output slot="value">4</output></il-slider>
      <il-disclosure variant="bordered" open><span slot="summary">Details</span><p>Body copy</p></il-disclosure>
      <il-segmented-control aria-label="View">
        <il-segment><input type="radio" name="dc-seg" id="dc-seg-a" checked /><label for="dc-seg-a">Day</label></il-segment>
        <il-segment><input type="radio" name="dc-seg" id="dc-seg-b" /><label for="dc-seg-b">Week</label></il-segment>
      </il-segmented-control>
      <il-dialog label="Editorial notice"><span slot="header">Notice</span><p>Body</p></il-dialog>
      <il-popover>Note</il-popover>
      <il-table>
        <table>
          <thead><tr><th>Column</th><th>Count</th></tr></thead>
          <tbody><tr><td>Alpha</td><td>120</td></tr></tbody>
        </table>
      </il-table>
      <il-tabs label="Sections">
        <button slot="tab" role="tab" aria-selected="true">One</button>
        <button slot="tab" role="tab" aria-selected="false">Two</button>
        <div role="tabpanel">Visible</div>
        <div role="tabpanel" hidden>Hidden</div>
      </il-tabs>
      <il-kbd><kbd>⌘K</kbd></il-kbd>
      <il-skeleton shape="text"></il-skeleton>
      <il-skeleton shape="block"></il-skeleton>
      <il-skeleton shape="circle"></il-skeleton>
      <il-toast tone="info" dismissible>
        <span slot="header">Notice</span>
        <span>Issue 42 updated.</span>
        <button slot="dismiss" type="button" aria-label="Dismiss">×</button>
      </il-toast>
      <il-pagination label="Pages">
        <button type="button" disabled>Prev</button>
        <a href="#1" aria-current="page">1</a>
        <a href="#2">2</a>
        <span>…</span>
        <button type="button">Next</button>
      </il-pagination>
    </div>
  `;

  it('uses no box shadows anywhere', async () => {
    const root = await fixture(samples());
    for (const el of Array.from(root.children)) {
      for (const style of stylesOf(el)) {
        expect(style.boxShadow, el.tagName).to.equal('none');
      }
    }
  });

  it('uses no gradients anywhere', async () => {
    const root = await fixture(samples());
    for (const el of Array.from(root.children)) {
      for (const style of stylesOf(el)) {
        expect(style.backgroundImage, el.tagName).to.equal('none');
      }
    }
  });

  it('keeps corners square on every boxed component', async () => {
    const root = await fixture(samples());
    for (const el of Array.from(root.children)) {
      for (const style of stylesOf(el)) {
        expect(style.borderTopLeftRadius, el.tagName).to.equal('0px');
      }
    }
  });

  it('slotted button text is set in small caps, not uppercase', async () => {
    const el = await fixture(html`<il-btn><button>Read more</button></il-btn>`);
    const button = el.querySelector('button')!;
    expect(getComputedStyle(button).fontVariantCaps).to.equal('all-small-caps');
    expect(getComputedStyle(button).textTransform).to.equal('none');
  });

  it('radio indicators are round', async () => {
    const el = await fixture(html`<il-radio><input type="radio" aria-label="r" /></il-radio>`);
    const indicator = el.shadowRoot!.querySelector('.indicator')!;
    expect(getComputedStyle(indicator).borderTopLeftRadius).to.equal('50%');
  });

  it('slotted Batch 2A controls keep zero shadows, zero gradients, square corners, and small-caps labels', async () => {
    const root = await fixture(samples());
    for (const el of Array.from(root.querySelectorAll('textarea, input[type="range"], input[type="radio"], il-segment'))) {
      const style = getComputedStyle(el);
      expect(style.boxShadow, el.tagName).to.equal('none');
      expect(style.backgroundImage, el.tagName).to.equal('none');
      expect(style.borderTopLeftRadius, el.tagName).to.equal('0px');
    }
    const taLabel = root.querySelector('il-textarea label')!;
    expect(getComputedStyle(taLabel).fontVariantCaps).to.equal('all-small-caps');
    expect(getComputedStyle(taLabel).textTransform).to.equal('none');

    const discSummary = root.querySelector('il-disclosure')!.shadowRoot!.querySelector('summary')!;
    expect(getComputedStyle(discSummary).fontVariantCaps).to.equal('all-small-caps');
    expect(getComputedStyle(discSummary).textTransform).to.equal('none');

    const segLabel = root.querySelector('il-segment label')!;
    expect(getComputedStyle(segLabel).fontVariantCaps).to.equal('all-small-caps');
    expect(getComputedStyle(segLabel).textTransform).to.equal('none');

    const sliderValue = root.querySelector('il-slider output')!;
    expect(getComputedStyle(sliderValue).fontVariantNumeric).to.include('lining-nums');
    expect(getComputedStyle(sliderValue).fontVariantNumeric).to.include('tabular-nums');
  });

  it('Batch 2B components honor Inkline rules, small caps, tabular figures, and zero shadows/blur', async () => {
    const root = await fixture(samples());

    // il-table: horizontal rules only, small caps th, tabular lining td, zero shadows
    const th = root.querySelector('il-table th')!;
    const td = root.querySelector('il-table td')!;
    const table = root.querySelector('il-table table')!;
    expect(getComputedStyle(th).fontVariantCaps).to.equal('all-small-caps');
    expect(getComputedStyle(th).textTransform).to.equal('none');
    expect(getComputedStyle(th).borderLeftStyle).to.equal('none');
    expect(getComputedStyle(th).borderRightStyle).to.equal('none');
    expect(getComputedStyle(td).fontVariantNumeric).to.include('lining-nums');
    expect(getComputedStyle(td).fontVariantNumeric).to.include('tabular-nums');
    expect(getComputedStyle(td).borderLeftStyle).to.equal('none');
    expect(getComputedStyle(td).borderRightStyle).to.equal('none');
    expect(getComputedStyle(table).boxShadow).to.equal('none');
    expect(getComputedStyle(td).boxShadow).to.equal('none');

    // il-dialog: double rule frame, zero shadow, backdrop free of blur & gradient
    const dialogHost = root.querySelector('il-dialog') as HTMLElement & { showModal: () => void; close: () => void };
    dialogHost.showModal();
    const innerDialog = dialogHost.shadowRoot!.querySelector('dialog')!;
    expect(getComputedStyle(innerDialog).borderTopStyle).to.equal('double');
    expect(getComputedStyle(innerDialog).boxShadow).to.equal('none');
    const backdrop = getComputedStyle(innerDialog, '::backdrop');
    expect(backdrop.backdropFilter).to.equal('none');
    expect(backdrop.backgroundImage).to.equal('none');
    dialogHost.close();

    // il-popover: hairline frame, square corners, zero shadow
    const popoverHost = root.querySelector('il-popover') as HTMLElement & { showPopover: () => void; hidePopover: () => void };
    popoverHost.showPopover();
    expect(getComputedStyle(popoverHost).boxShadow).to.equal('none');
    expect(getComputedStyle(popoverHost).borderTopLeftRadius).to.equal('0px');
    expect(getComputedStyle(popoverHost).borderTopWidth).to.equal('1px');
    popoverHost.hidePopover();

    // il-tabs: small-caps tab, active bottom rule, zero shadow, [hidden] panel computes display: none
    const tab = root.querySelector('il-tabs [role="tab"]')!;
    expect(getComputedStyle(tab).fontVariantCaps).to.equal('all-small-caps');
    expect(getComputedStyle(tab).textTransform).to.equal('none');
    expect(getComputedStyle(tab).boxShadow).to.equal('none');
    expect(getComputedStyle(tab).borderBottomWidth).to.equal('2px');
    expect(getComputedStyle(tab).borderBottomColor).to.not.equal('rgba(0, 0, 0, 0)');
    const hiddenPanel = root.querySelector('il-tabs [role="tabpanel"][hidden]')!;
    expect(getComputedStyle(hiddenPanel).display).to.equal('none');
  });

  it('Batch 2C components honor Inkline rules, small caps, figures, square corners, and zero shadows', async () => {
    const root = await fixture(samples());

    // il-kbd: hairline border, square corners, zero shadow
    const kbdHost = root.querySelector('il-kbd')!;
    expect(getComputedStyle(kbdHost).borderTopLeftRadius).to.equal('0px');
    expect(getComputedStyle(kbdHost).boxShadow).to.equal('none');
    expect(getComputedStyle(kbdHost).borderTopWidth).to.equal('1px');

    // il-skeleton: 0px radius on ALL 3 shapes (text, block, circle), zero shadow
    for (const shape of ['text', 'block', 'circle']) {
      const skel = root.querySelector(`il-skeleton[shape="${shape}"]`)!;
      const s = getComputedStyle(skel);
      expect(s.borderTopLeftRadius, `il-skeleton[shape="${shape}"]`).to.equal('0px');
      expect(s.boxShadow, `il-skeleton[shape="${shape}"]`).to.equal('none');
    }

    // il-toast: double top rule, small-caps header, old-style figures, zero shadow, 0px radius
    const toast = root.querySelector('il-toast')!;
    const toastStyle = getComputedStyle(toast);
    expect(toastStyle.borderTopStyle).to.equal('double');
    expect(toastStyle.boxShadow).to.equal('none');
    expect(toastStyle.borderTopLeftRadius).to.equal('0px');
    expect(toastStyle.fontVariantNumeric).to.include('oldstyle-nums');
    expect(toastStyle.fontVariantNumeric).to.include('proportional-nums');
    const toastHeader = toast.querySelector('[slot="header"]')!;
    expect(getComputedStyle(toastHeader).fontVariantCaps).to.equal('all-small-caps');
    expect(getComputedStyle(toastHeader).textTransform).to.equal('none');

    // il-pagination: small caps, lining tabular figures, active bottom border, zero shadow, 0px radius
    const activePage = root.querySelector('il-pagination [aria-current="page"]')!;
    const pageStyle = getComputedStyle(activePage);
    expect(pageStyle.fontVariantCaps).to.equal('all-small-caps');
    expect(pageStyle.textTransform).to.equal('none');
    expect(pageStyle.fontVariantNumeric).to.include('lining-nums');
    expect(pageStyle.fontVariantNumeric).to.include('tabular-nums');
    expect(pageStyle.borderBottomWidth).to.equal('2px');
    expect(pageStyle.borderBottomColor).to.not.equal('rgba(0, 0, 0, 0)');
    expect(pageStyle.boxShadow).to.equal('none');
    expect(pageStyle.borderTopLeftRadius).to.equal('0px');
  });

  it('every component with a transition or animation respects prefers-reduced-motion', () => {
    const offenders: string[] = [];
    for (const [name, value] of Object.entries(components)) {
      const styles = (value as { styles?: CSSResultGroup }).styles;
      if (!styles) continue;
      const cssText = [styles].flat(Infinity as 1).map(s => (s as CSSResult).cssText ?? '').join('\n');
      if (/\b(?:transition|animation)\s*:(?!\s*none)/.test(cssText) && !cssText.includes('prefers-reduced-motion')) {
        offenders.push(name);
      }
    }
    expect(offenders).to.deep.equal([]);
  });
});
