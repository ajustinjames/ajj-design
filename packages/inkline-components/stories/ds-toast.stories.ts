import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-toast/ds-toast.js';
import { paper } from './_paper.js';

type DsToastArgs = {
  tone: 'info' | 'success' | 'warning' | 'error';
  dismissible: boolean;
  header: string;
  body: string;
};

const meta: Meta<DsToastArgs> = {
  title: 'Inkline/il-toast',
  tags: ['autodocs'],
  decorators: [paper],
  render: ({ tone, dismissible, header, body }) => html`
    <il-toast tone="${tone}" ?dismissible=${dismissible}>
      <span slot="header">${header}</span>
      <span>${body}</span>
      ${dismissible ? html`<button slot="dismiss" type="button" aria-label="Dismiss">×</button>` : ''}
    </il-toast>
  `,
  argTypes: {
    tone: { control: { type: 'select' }, options: ['info', 'success', 'warning', 'error'] },
    dismissible: { control: 'boolean' },
    header: { control: 'text' },
    body: { control: 'text' },
  },
  args: {
    tone: 'info',
    dismissible: true,
    header: 'Edition updated',
    body: 'Issue 42 has been archived with 3 editorial corrections.',
  },
};

export default meta;
type Story = StoryObj<DsToastArgs>;

export const Info: Story = {};
export const Success: Story = {
  args: { tone: 'success', header: 'Draft saved', body: 'Your manuscript changes were stored at 14:20.' },
};
export const Warning: Story = {
  args: { tone: 'warning', header: 'Press deadline', body: 'Final proofs lock in 15 minutes.' },
};
export const Error: Story = {
  args: { tone: 'error', header: 'Dispatch failed', body: 'Unable to publish edition 43. Please retry.' },
};
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:14px;">
      <il-toast tone="info" dismissible>
        <span slot="header">Edition updated</span>
        <span>Issue 42 has been archived with 3 corrections.</span>
        <button slot="dismiss" type="button" aria-label="Dismiss">×</button>
      </il-toast>
      <il-toast tone="success">
        <span slot="header">Draft saved</span>
        <span>Your manuscript changes were stored at 14:20.</span>
      </il-toast>
      <il-toast tone="warning" dismissible>
        <span slot="header">Press deadline</span>
        <span>Final proofs lock in 15 minutes.</span>
        <button slot="dismiss" type="button" aria-label="Dismiss">×</button>
      </il-toast>
      <il-toast tone="error" dismissible>
        <span slot="header">Dispatch failed</span>
        <span>Unable to publish edition 43.</span>
        <button slot="dismiss" type="button" aria-label="Dismiss">×</button>
      </il-toast>
    </div>
  `,
};
