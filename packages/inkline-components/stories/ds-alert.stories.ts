import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-alert/ds-alert.js';
import { paper } from './_paper.js';

const meta: Meta = {
  title: 'Inkline/il-alert',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ tone, header, body }) => html`
    <il-alert tone="${tone}" style="max-width:400px;">
      <span slot="header">${header}</span>
      <p>${body}</p>
    </il-alert>
  `,
  argTypes: {
    tone: { control: { type: 'select' }, options: ['info', 'success', 'warning', 'error'] },
    header: { control: 'text' },
    body: { control: 'text' },
  },
  args: { tone: 'info', header: 'Editor’s note', body: 'This article was updated on 12 March to correct a figure in the third paragraph.' },
};
export default meta;
type Story = StoryObj;
export const Info: Story = {};
export const Success: Story = { args: { tone: 'success', header: 'Subscription confirmed' } };
export const Warning: Story = { args: { tone: 'warning', header: 'Embargoed until 6 a.m.' } };
export const Error: Story = { args: { tone: 'error', header: 'Payment declined' } };
