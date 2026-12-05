import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-toggle/ds-toggle.js';
import { paper } from './_paper.js';

const meta: Meta = {
  title: 'Inkline/il-toggle',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ checked, disabled, label }) => html`
    <il-toggle ?disabled="${disabled}">
      <input type="checkbox" id="toggle-story" ?checked="${checked}" ?disabled="${disabled}" />
      <label for="toggle-story">${label}</label>
    </il-toggle>
  `,
  argTypes: {
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
    label: { control: 'text' },
  },
  args: { checked: false, disabled: false, label: 'Reader mode' },
};
export default meta;
type Story = StoryObj;
export const Off: Story = {};
export const On: Story = { args: { checked: true } };
export const Disabled: Story = { args: { disabled: true } };
