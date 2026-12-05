import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-select/ds-select.js';
import { paper } from './_paper.js';

const meta: Meta = {
  title: 'Inkline/il-select',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ state, disabled }) => html`
    <il-select state="${state}" ?disabled="${disabled}" style="width:240px;">
      <select id="sel-story" ?disabled="${disabled}">
        <option value="">Choose a section</option>
        <option value="alpha">World</option>
        <option value="beta">Politics</option>
        <option value="gamma">Culture</option>
      </select>
    </il-select>
  `,
  argTypes: {
    state: { control: { type: 'select' }, options: ['default', 'error', 'success'] },
    disabled: { control: 'boolean' },
  },
  args: { state: 'default', disabled: false },
};
export default meta;
type Story = StoryObj;
export const Default: Story = {};
export const Error: Story = { args: { state: 'error' } };
export const Success: Story = { args: { state: 'success' } };
export const Disabled: Story = { args: { disabled: true } };
