import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-dialog/ds-dialog.js';
import '../src/ds-btn/ds-btn.js';
import { paper } from './_paper.js';

type DsDialogArgs = {
  size: 'sm' | 'md' | 'lg';
  closedby: 'any' | 'closerequest' | 'none';
};

const meta: Meta<DsDialogArgs> = {
  title: 'Inkline/il-dialog',
  tags: ['autodocs'],
  decorators: [paper],
  argTypes: {
    size: { control: { type: 'radio' }, options: ['sm', 'md', 'lg'] },
    closedby: { control: { type: 'radio' }, options: ['any', 'closerequest', 'none'] },
  },
  args: { size: 'md', closedby: 'any' },
  render: ({ size, closedby }) => html`
    <div>
      <il-btn variant="primary">
        <button @click=${(e: Event) => {
          const dlg = (e.currentTarget as HTMLElement).closest('div')?.querySelector('il-dialog') as (HTMLElement & { showModal: () => void }) | null;
          dlg?.showModal();
        }}>Open dialog</button>
      </il-btn>
      <il-dialog size="${size}" closedby="${closedby}">
        <span slot="header">Confirm deployment</span>
        <p style="margin:0;">This publishes the selected release artifacts to production.</p>
        <div slot="footer" style="display:flex;gap:8px;">
          <il-btn variant="ghost"><button @click=${(e: Event) => ((e.currentTarget as HTMLElement).closest('il-dialog') as (HTMLElement & { close: () => void }) | null)?.close()}>Cancel</button></il-btn>
          <form method="dialog">
            <il-btn variant="primary"><button type="submit" value="confirm">Deploy</button></il-btn>
          </form>
        </div>
      </il-dialog>
    </div>
  `,
};

export default meta;
type Story = StoryObj<DsDialogArgs>;

export const Default: Story = {};
export const Small: Story = { args: { size: 'sm' } };
export const Large: Story = { args: { size: 'lg' } };
