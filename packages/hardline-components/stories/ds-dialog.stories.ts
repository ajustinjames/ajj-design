import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-dialog/ds-dialog.js';
import '../src/ds-btn/ds-btn.js';

type DsDialogArgs = {
  size: 'sm' | 'md' | 'lg';
  closedby: 'any' | 'closerequest' | 'none';
};

const meta: Meta<DsDialogArgs> = {
  title: 'Hardline/hl-dialog',
  tags: ['autodocs'],
  argTypes: {
    size: { control: { type: 'radio' }, options: ['sm', 'md', 'lg'] },
    closedby: { control: { type: 'radio' }, options: ['any', 'closerequest', 'none'] },
  },
  args: { size: 'md', closedby: 'any' },
  render: ({ size, closedby }) => html`
    <div>
      <hl-btn variant="primary">
        <button @click=${(e: Event) => {
          const dlg = (e.currentTarget as HTMLElement).closest('div')?.querySelector('hl-dialog') as (HTMLElement & { showModal: () => void }) | null;
          dlg?.showModal();
        }}>Open dialog</button>
      </hl-btn>
      <hl-dialog size="${size}" closedby="${closedby}">
        <span slot="header">Confirm deployment</span>
        <p style="margin:0;">This publishes the selected release artifacts to production.</p>
        <div slot="footer" style="display:flex;gap:8px;">
          <hl-btn variant="ghost"><button @click=${(e: Event) => ((e.currentTarget as HTMLElement).closest('hl-dialog') as (HTMLElement & { close: () => void }) | null)?.close()}>Cancel</button></hl-btn>
          <form method="dialog">
            <hl-btn variant="primary"><button type="submit" value="confirm">Deploy</button></hl-btn>
          </form>
        </div>
      </hl-dialog>
    </div>
  `,
};

export default meta;
type Story = StoryObj<DsDialogArgs>;

export const Default: Story = {};
export const Small: Story = { args: { size: 'sm' } };
export const Large: Story = { args: { size: 'lg' } };
