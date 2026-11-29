import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-link/ds-link.js';
import { paper } from './_paper.js';

const meta: Meta = {
  title: 'Inkline/il-link',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ tone, label }) => html`
    <il-link tone="${tone}"><a href="#">${label}</a></il-link>
  `,
  argTypes: {
    tone: { control: { type: 'select' }, options: ['default', 'muted', 'accent'] },
    label: { control: 'text' },
  },
  args: { tone: 'default', label: 'Read the full investigation' },
};
export default meta;
type Story = StoryObj;
export const Default: Story = {};
export const Muted: Story = { args: { tone: 'muted' } };
export const Accent: Story = { args: { tone: 'accent' } };
