import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-badge/ds-badge.js';
import { paper } from './_paper.js';

const meta: Meta = {
  title: 'Inkline/il-badge',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ tone, label }) => html`<il-badge tone="${tone}">${label}</il-badge>`,
  argTypes: {
    tone: { control: { type: 'select' }, options: ['default', 'accent', 'success', 'error', 'warning'] },
    label: { control: 'text' },
  },
  args: { tone: 'default', label: 'Opinion' },
};
export default meta;
type Story = StoryObj;
export const Default: Story = {};
export const Accent: Story = { args: { tone: 'accent', label: 'Exclusive' } };
export const Success: Story = { args: { tone: 'success', label: 'Verified' } };
export const Error: Story = { args: { tone: 'error', label: 'Retracted' } };
export const Warning: Story = { args: { tone: 'warning', label: 'Developing' } };
