import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-dialog/ds-dialog.js';
import '../src/ds-btn/ds-btn.js';
import { glassBackdrop } from './_glass-backdrop.js';

type DsDialogArgs = {
  size: 'sm' | 'md' | 'lg';
  closedby: 'any' | 'closerequest' | 'none';
};

const meta: Meta<DsDialogArgs> = {
  title: 'Glassline/gl-dialog',
  tags: ['autodocs'],
  decorators: [glassBackdrop],
  argTypes: {
    size: { control: { type: 'radio' }, options: ['sm', 'md', 'lg'] },
    closedby: { control: { type: 'radio' }, options: ['any', 'closerequest', 'none'] },
  },
  args: { size: 'md', closedby: 'any' },
  render: ({ size, closedby }) => html`
    <div>
      <gl-btn variant="primary">
        <button @click=${(e: Event) => {
          const dlg = (e.currentTarget as HTMLElement).closest('div')?.querySelector('gl-dialog') as (HTMLElement & { showModal: () => void }) | null;
          dlg?.showModal();
        }}>Open dialog</button>
      </gl-btn>
      <gl-dialog size="${size}" closedby="${closedby}">
        <span slot="header">Confirm deployment</span>
        <p style="margin:0;">This publishes the selected release artifacts to production.</p>
        <div slot="footer" style="display:flex;gap:8px;">
          <gl-btn variant="ghost"><button @click=${(e: Event) => ((e.currentTarget as HTMLElement).closest('gl-dialog') as (HTMLElement & { close: () => void }) | null)?.close()}>Cancel</button></gl-btn>
          <form method="dialog">
            <gl-btn variant="primary"><button type="submit" value="confirm">Deploy</button></gl-btn>
          </form>
        </div>
      </gl-dialog>
    </div>
  `,
};

export default meta;
type Story = StoryObj<DsDialogArgs>;

export const Default: Story = {};
export const Small: Story = { args: { size: 'sm' } };
export const Large: Story = { args: { size: 'lg' } };
