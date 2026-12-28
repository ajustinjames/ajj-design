import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-pagination/ds-pagination.js';
import { glassBackdrop } from './_glass-backdrop.js';

type DsPaginationArgs = {
  size: 'sm' | 'md';
  label: string;
};

const renderPagination = ({ size, label }: DsPaginationArgs) => html`
  <gl-pagination size="${size}" label="${label}">
    <button type="button" disabled aria-label="Previous page">Prev</button>
    <a href="#page-1" aria-current="page">1</a>
    <a href="#page-2">2</a>
    <a href="#page-3">3</a>
    <span aria-hidden="true">…</span>
    <a href="#page-12">12</a>
    <button type="button" aria-label="Next page">Next</button>
  </gl-pagination>
`;

const meta: Meta<DsPaginationArgs> = {
  title: 'Glassline/gl-pagination',
  tags: ['autodocs'],
  decorators: [glassBackdrop],
  render: (args) => renderPagination(args),
  argTypes: {
    size: { control: { type: 'radio' }, options: ['sm', 'md'] },
    label: { control: 'text' },
  },
  args: { size: 'md', label: 'Pagination' },
};

export default meta;
type Story = StoryObj<DsPaginationArgs>;

export const Default: Story = {};
export const Small: Story = { args: { size: 'sm' } };
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:16px;">
      ${renderPagination({ size: 'md', label: 'Primary pagination' })}
      ${renderPagination({ size: 'sm', label: 'Compact pagination' })}
    </div>
  `,
};
