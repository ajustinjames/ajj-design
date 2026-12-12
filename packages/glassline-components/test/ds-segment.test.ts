import { fixture, html, expect } from '@open-wc/testing';
import '../src/ds-segmented-control/ds-segmented-control.js';
import '../src/ds-segment/ds-segment.js';

describe('gl-segment', () => {
  it('selects the native radio on click and reflects programmatic checked state', async () => {
    const group = await fixture(html`
      <gl-segmented-control aria-label="Range">
        <gl-segment><input type="radio" name="seg-1" id="s1-a" value="a" checked /><label for="s1-a">Day</label></gl-segment>
        <gl-segment><input type="radio" name="seg-1" id="s1-b" value="b" /><label for="s1-b">Month</label></gl-segment>
      </gl-segmented-control>
    `);
    const a = group.querySelector<HTMLInputElement>('#s1-a')!;
    const b = group.querySelector<HTMLInputElement>('#s1-b')!;

    expect(a.checked).to.equal(true);
    b.click();
    expect(b.checked).to.equal(true);
    expect(a.checked).to.equal(false);

    a.checked = true;
    expect(a.matches(':checked')).to.equal(true);
    expect(b.matches(':checked')).to.equal(false);
  });
  it('keeps the label stacked above the checked radio when focused', async () => {
    const group = await fixture(html`
      <gl-segmented-control aria-label="Focus test">
        <gl-segment><input type="radio" name="seg-f" id="sf-a" checked /><label for="sf-a">Day</label></gl-segment>
        <gl-segment><input type="radio" name="seg-f" id="sf-b" /><label for="sf-b">Week</label></gl-segment>
      </gl-segmented-control>
    `);
    const radio = group.querySelector<HTMLInputElement>('#sf-a')!;
    const label = group.querySelector<HTMLLabelElement>('label[for="sf-a"]')!;
    radio.focus();
    const radioZ = Number(getComputedStyle(radio).zIndex || 0);
    const labelZ = Number(getComputedStyle(label).zIndex || 0);
    expect(labelZ).to.be.greaterThan(radioZ);
  });
});
