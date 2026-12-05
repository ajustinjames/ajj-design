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

  it('every component with a transition disables it under prefers-reduced-motion', () => {
    const offenders: string[] = [];
    for (const [name, value] of Object.entries(components)) {
      const styles = (value as { styles?: CSSResultGroup }).styles;
      if (!styles) continue;
      const cssText = [styles].flat(Infinity as 1).map(s => (s as CSSResult).cssText ?? '').join('\n');
      if (/\btransition\s*:(?!\s*none)/.test(cssText) && !cssText.includes('prefers-reduced-motion')) {
        offenders.push(name);
      }
    }
    expect(offenders).to.deep.equal([]);
  });
});
