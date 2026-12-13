import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-table/ds-table.js';
import { paper } from './_paper.js';

type DsTableArgs = {
  density: 'default' | 'compact';
  striped: boolean;
  stickyHeader: boolean;
};

const renderTable = ({ density, striped, stickyHeader }: DsTableArgs) => html`
  <div style="width:480px;max-width:100%;">
    <il-table density="${density}" ?striped=${striped} ?sticky-header=${stickyHeader}>
      <table>
        <caption>System Telemetry</caption>
        <thead>
          <tr><th>Package</th><th>Gzip</th><th>Status</th></tr>
        </thead>
        <tbody>
          <tr><td>hardline-components</td><td>9.4 KB</td><td>Published</td></tr>
          <tr><td>glassline-components</td><td>10.7 KB</td><td>Published</td></tr>
          <tr><td>inkline-components</td><td>10.9 KB</td><td>Published</td></tr>
          <tr><td>hardline-tokens</td><td>0.6 KB</td><td>Published</td></tr>
        </tbody>
      </table>
    </il-table>
  </div>
`;

const meta: Meta<DsTableArgs> = {
  title: 'Inkline/il-table',
  tags: ['autodocs'],
  decorators: [paper],
  render: (args) => renderTable(args),
  argTypes: {
    density: { control: { type: 'radio' }, options: ['default', 'compact'] },
    striped: { control: 'boolean' },
    stickyHeader: { control: 'boolean' },
  },
  args: { density: 'default', striped: false, stickyHeader: false },
};

export default meta;
type Story = StoryObj<DsTableArgs>;

export const Default: Story = {};
export const CompactStriped: Story = { args: { density: 'compact', striped: true } };
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:20px;">
      ${renderTable({ density: 'default', striped: false, stickyHeader: false })}
      ${renderTable({ density: 'compact', striped: true, stickyHeader: false })}
    </div>
  `,
};
