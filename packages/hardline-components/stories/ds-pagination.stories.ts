import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-pagination/ds-pagination.js';

type DsPaginationArgs = {
  size: 'sm' | 'md';
  label: string;
};

const renderPagination = ({ size, label }: DsPaginationArgs) => html`
  <hl-pagination size="${size}" label="${label}">
    <button type="button" disabled>Prev</button>
    <a href="#1" aria-current="page">1</a>
    <a href="#2">2</a>
    <a href="#3">3</a>
    <span aria-hidden="true">…</span>
    <a href="#12">12</a>
    <a href="#2">Next</a>
  </hl-pagination>
`;

const meta: Meta<DsPaginationArgs> = {
  title: 'Hardline/hl-pagination',
  tags: ['autodocs'],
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
      <hl-pagination label="Default pagination">
        <button type="button" disabled>Prev</button>
        <a href="#1" aria-current="page">1</a>
        <a href="#2">2</a>
        <a href="#3">3</a>
        <span aria-hidden="true">…</span>
        <a href="#12">12</a>
        <a href="#2">Next</a>
      </hl-pagination>
      <hl-pagination size="sm" label="Small pagination">
        <a href="#1">Prev</a>
        <a href="#1">1</a>
        <a href="#2" aria-current="page">2</a>
        <a href="#3">3</a>
        <a role="link" aria-disabled="true">Next</a>
      </hl-pagination>
    </div>
  `,
};
