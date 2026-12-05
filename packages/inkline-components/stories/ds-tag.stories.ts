import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-tag/ds-tag.js';
import { paper } from './_paper.js';

const meta: Meta = {
  title: 'Inkline/il-tag',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ label, dismissible }) => html`
    <il-tag ?dismissible="${dismissible}">
      ${label}
      ${dismissible ? html`<button slot="dismiss" onclick="this.closest('il-tag').remove()">×</button>` : ''}
    </il-tag>
  `,
  argTypes: {
    label: { control: 'text' },
    dismissible: { control: 'boolean' },
  },
  args: { label: 'Long reads', dismissible: false },
};
export default meta;
type Story = StoryObj;
export const Default: Story = {};
export const Dismissible: Story = { args: { dismissible: true } };
