import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-toast/ds-toast.js';
import '../src/ds-btn/ds-btn.js';
import { glassBackdrop } from './_glass-backdrop.js';

type DsToastArgs = {
  tone: 'info' | 'success' | 'warning' | 'error';
  dismissible: boolean;
  header: string;
  body: string;
};

const meta: Meta<DsToastArgs> = {
  title: 'Glassline/gl-toast',
  tags: ['autodocs'],
  decorators: [glassBackdrop],
  render: ({ tone, dismissible, header, body }) => html`
    <gl-toast tone="${tone}" ?dismissible=${dismissible}>
      <span slot="header">${header}</span>
      ${body}
      <button slot="dismiss" type="button" aria-label="Dismiss">×</button>
    </gl-toast>
  `,
  argTypes: {
    tone: { control: { type: 'radio' }, options: ['info', 'success', 'warning', 'error'] },
    dismissible: { control: 'boolean' },
    header: { control: 'text' },
    body: { control: 'text' },
  },
  args: {
    tone: 'info',
    dismissible: true,
    header: 'Sync complete',
    body: 'All workspace tokens are up to date.',
  },
};

export default meta;
type Story = StoryObj<DsToastArgs>;

export const Info: Story = { args: { tone: 'info' } };
export const Success: Story = {
  args: { tone: 'success', header: 'Published', body: 'Package v0.2.0 is now live.' },
};
export const Warning: Story = {
  args: { tone: 'warning', header: 'Connection unstable', body: 'Retrying background sync.' },
};
export const Error: Story = {
  args: { tone: 'error', header: 'Upload failed', body: 'Check permissions and try again.' },
};
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:12px;width:380px;max-width:100%;">
      <gl-toast tone="info" dismissible>
        <span slot="header">Update available</span>
        Refresh to load the latest theme tokens.
        <gl-btn slot="action" size="sm"><button type="button">Reload</button></gl-btn>
        <button slot="dismiss" type="button" aria-label="Dismiss">×</button>
      </gl-toast>
      <gl-toast tone="success" dismissible>
        <span slot="header">Saved</span>
        Document changes were synced.
        <button slot="dismiss" type="button" aria-label="Dismiss">×</button>
      </gl-toast>
      <gl-toast tone="warning">
        <span slot="header">Storage almost full</span>
        Archive older snapshots to free space.
      </gl-toast>
      <gl-toast tone="error" dismissible>
        <span slot="header">Sync failed</span>
        Unable to reach the remote server.
        <button slot="dismiss" type="button" aria-label="Dismiss">×</button>
      </gl-toast>
    </div>
  `,
};
