import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-toast/ds-toast.js';
import '../src/ds-btn/ds-btn.js';

type DsToastArgs = {
  tone: 'info' | 'success' | 'warning' | 'error';
  dismissible: boolean;
  header: string;
  body: string;
};

const meta: Meta<DsToastArgs> = {
  title: 'Hardline/hl-toast',
  tags: ['autodocs'],
  render: ({ tone, dismissible, header, body }) => html`
    <hl-toast tone="${tone}" ?dismissible="${dismissible}">
      <span slot="header">${header}</span>
      <span>${body}</span>
      ${dismissible ? html`<button type="button" slot="dismiss" aria-label="Dismiss">×</button>` : ''}
    </hl-toast>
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
    header: 'System status',
    body: 'Token pipeline rebuilt without errors.',
  },
};

export default meta;
type Story = StoryObj<DsToastArgs>;

export const Info: Story = {};
export const Success: Story = {
  args: { tone: 'success', header: 'Deployed', body: 'Release 0.4.0 is live.' },
};
export const Warning: Story = {
  args: { tone: 'warning', header: 'Rate limit', body: 'Approaching API request threshold.' },
};
export const Error: Story = {
  args: { tone: 'error', header: 'Build failed', body: 'Bundle check exited with status 1.' },
};
export const WithAction: Story = {
  render: () => html`
    <hl-toast tone="info" dismissible>
      <span slot="header">Archived</span>
      <span>Component draft moved to archive.</span>
      <hl-btn slot="action" size="sm"><button type="button">Undo</button></hl-btn>
      <button type="button" slot="dismiss" aria-label="Dismiss">×</button>
    </hl-toast>
  `,
};
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:12px;">
      <hl-toast tone="info" dismissible>
        <span slot="header">Info</span>
        <span>Configuration synced with workspace.</span>
        <button type="button" slot="dismiss" aria-label="Dismiss">×</button>
      </hl-toast>
      <hl-toast tone="success" dismissible>
        <span slot="header">Success</span>
        <span>Package published to registry.</span>
        <hl-btn slot="action" size="sm"><button type="button">View</button></hl-btn>
        <button type="button" slot="dismiss" aria-label="Dismiss">×</button>
      </hl-toast>
      <hl-toast tone="warning">
        <span slot="header">Warning</span>
        <span>Deprecated token referenced in build.</span>
      </hl-toast>
      <hl-toast tone="error" dismissible>
        <span slot="header">Error</span>
        <span>Checksum verification failed.</span>
        <button type="button" slot="dismiss" aria-label="Dismiss">×</button>
      </hl-toast>
    </div>
  `,
};
