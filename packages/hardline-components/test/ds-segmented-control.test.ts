import { fixture, html, expect } from '@open-wc/testing';
import type { DsSegmentedControl } from '../src/ds-segmented-control/ds-segmented-control.js';
import '../src/ds-segmented-control/ds-segmented-control.js';
import '../src/ds-segment/ds-segment.js';

describe('hl-segmented-control', () => {
  it('defaults size to md and sets role="radiogroup" outside a fieldset', async () => {
    const el = await fixture<DsSegmentedControl>(html`
      <hl-segmented-control aria-label="View">
        <hl-segment><input type="radio" name="v1" id="v1-a" value="a" checked /><label for="v1-a">Day</label></hl-segment>
        <hl-segment><input type="radio" name="v1" id="v1-b" value="b" /><label for="v1-b">Week</label></hl-segment>
      </hl-segmented-control>
    `);
    expect(el.size).to.equal('md');
    expect(el.fullWidth).to.equal(false);
    expect(el.getAttribute('role')).to.equal('radiogroup');
  });

  it('omits redundant radiogroup role when wrapped in a fieldset', async () => {
    const fsEl = await fixture<HTMLFieldSetElement>(html`
      <fieldset>
        <legend>View</legend>
        <hl-segmented-control full-width size="sm">
          <hl-segment><input type="radio" name="v2" id="v2-a" checked /><label for="v2-a">Day</label></hl-segment>
          <hl-segment><input type="radio" name="v2" id="v2-b" /><label for="v2-b">Week</label></hl-segment>
        </hl-segmented-control>
      </fieldset>
    `);
    const el = fsEl.querySelector<DsSegmentedControl>('hl-segmented-control')!;
    expect(el.hasAttribute('role')).to.equal(false);
    expect(el.fullWidth).to.equal(true);
    expect(el.getAttribute('size')).to.equal('sm');
  });

  it('respects fieldset[disabled] across all slotted segments', async () => {
    const fsEl = await fixture<HTMLFieldSetElement>(html`
      <fieldset disabled>
        <legend>Locked</legend>
        <hl-segmented-control>
          <hl-segment><input type="radio" name="v3" id="v3-a" checked /><label for="v3-a">One</label></hl-segment>
          <hl-segment><input type="radio" name="v3" id="v3-b" /><label for="v3-b">Two</label></hl-segment>
        </hl-segmented-control>
      </fieldset>
    `);
    const radios = fsEl.querySelectorAll<HTMLInputElement>('input[type="radio"]');
    expect(radios[0].matches(':disabled')).to.equal(true);
    expect(radios[1].matches(':disabled')).to.equal(true);
  });
  it('emits no disabled-sync warning when wrapped in <fieldset disabled>', async () => {
    const warns: unknown[][] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => warns.push(args);
    try {
      await fixture(html`
        <fieldset disabled>
          <legend>Locked</legend>
          <hl-segmented-control disabled>
            <hl-segment><input type="radio" name="v4" id="v4-a" checked /><label for="v4-a">One</label></hl-segment>
            <hl-segment><input type="radio" name="v4" id="v4-b" /><label for="v4-b">Two</label></hl-segment>
          </hl-segmented-control>
        </fieldset>
      `);
      expect(warns.length).to.equal(0);
    } finally {
      console.warn = origWarn;
    }
  });
});
