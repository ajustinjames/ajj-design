import { fixture, html, expect } from '@open-wc/testing';
import type { DsTable } from '../src/ds-table/ds-table.js';
import '../src/ds-table/ds-table.js';

describe('hl-table', () => {
  it('defaults density to default, striped false, stickyHeader false and adopts shared light stylesheet once', async () => {
    const el = await fixture<DsTable>(html`
      <hl-table>
        <table>
          <caption>Quarterly Metrics</caption>
          <thead><tr><th>Metric</th><th>Value</th></tr></thead>
          <tbody>
            <tr><td>Latency</td><td>14ms</td></tr>
            <tr><td>Throughput</td><td>940/s</td></tr>
          </tbody>
        </table>
      </hl-table>
    `);
    expect(el.density).to.equal('default');
    expect(el.striped).to.equal(false);
    expect(el.stickyHeader).to.equal(false);

    const table = el.querySelector('table')!;
    expect(getComputedStyle(table).borderCollapse).to.equal('separate');

    const countBefore = document.adoptedStyleSheets.length;
    await fixture<DsTable>(html`<hl-table><table><tbody><tr><td>2</td></tr></tbody></table></hl-table>`);
    expect(document.adoptedStyleSheets.length).to.equal(countBefore);
  });

  it('reflects density, striped, and sticky-header attributes and applies sticky positioning', async () => {
    const el = await fixture<DsTable>(html`
      <hl-table density="compact" striped sticky-header>
        <table>
          <thead><tr><th>Name</th><th>Score</th></tr></thead>
          <tbody>
            <tr><td>Alpha</td><td>98</td></tr>
            <tr><td>Beta</td><td>94</td></tr>
          </tbody>
        </table>
      </hl-table>
    `);
    expect(el.getAttribute('density')).to.equal('compact');
    expect(el.hasAttribute('striped')).to.equal(true);
    expect(el.hasAttribute('sticky-header')).to.equal(true);
    const th = el.querySelector('th')!;
    expect(getComputedStyle(th).position).to.equal('sticky');
  });
});
