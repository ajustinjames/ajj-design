import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-spinner/ds-spinner.js';
import { paper } from './_paper.js';

const meta: Meta = {
  title: 'Inkline/il-spinner',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ size, label }) => html`<il-spinner size="${size}" label="${label}"></il-spinner>`,
  argTypes: {
    size: { control: { type: 'select' }, options: ['sm', 'md', 'lg'] },
    label: { control: 'text' },
  },
  args: { size: 'md', label: 'Loading' },
};
export default meta;
type Story = StoryObj;
export const Small: Story = { args: { size: 'sm' } };
export const Medium: Story = { args: { size: 'md' } };
export const Large: Story = { args: { size: 'lg' } };
