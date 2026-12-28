import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-pagination/ds-pagination.js';
import { paper } from './_paper.js';

type DsPaginationArgs = {
  size: 'sm' | 'md';
  label: string;
};

const renderPagination = ({ size, label }: DsPaginationArgs) => html`
  <il-pagination size="${size}" label="${label}">
    <button type="button" disabled>Prev</button>
    <a href="#p1" aria-current="page" @click=${(e: Event) => e.preventDefault()}>1</a>
    <a href="#p2" @click=${(e: Event) => e.preventDefault()}>2</a>
    <a href="#p3" @click=${(e: Event) => e.preventDefault()}>3</a>
    <span aria-hidden="true">…</span>
    <a href="#p12" @click=${(e: Event) => e.preventDefault()}>12</a>
    <button type="button">Next</button>
  </il-pagination>
`;

const meta: Meta<DsPaginationArgs> = {
  title: 'Inkline/il-pagination',
  tags: ['autodocs'],
  decorators: [paper],
  render: (args) => renderPagination(args),
  argTypes: {
    size: { control: { type: 'radio' }, options: ['sm', 'md'] },
    label: { control: 'text' },
  },
  args: { size: 'md', label: 'Archive pagination' },
};

export default meta;
type Story = StoryObj<DsPaginationArgs>;

export const Medium: Story = {};
export const Small: Story = { args: { size: 'sm' } };
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:20px;">
      ${renderPagination({ size: 'md', label: 'Medium pagination' })}
      ${renderPagination({ size: 'sm', label: 'Small pagination' })}
    </div>
  `,
};
