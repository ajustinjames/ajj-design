import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-checkbox/ds-checkbox.js';
import { paper } from './_paper.js';

const meta: Meta = {
  title: 'Inkline/il-checkbox',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ checked, disabled, label }) => html`
    <il-checkbox ?disabled="${disabled}">
      <input type="checkbox" id="cb-story" ?checked="${checked}" ?disabled="${disabled}" />
      <label for="cb-story">${label}</label>
    </il-checkbox>
  `,
  argTypes: {
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: { checked: false, disabled: false, label: 'Send me the morning briefing' },
};
export default meta;
type Story = StoryObj;
export const Default: Story = {};
export const Checked: Story = { args: { checked: true } };
export const Disabled: Story = { args: { disabled: true } };
export const CheckedDisabled: Story = { args: { checked: true, disabled: true } };
