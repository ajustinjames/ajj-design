import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-kbd/ds-kbd.js';
import { glassBackdrop } from './_glass-backdrop.js';

type DsKbdArgs = {
  size: 'sm' | 'md';
  label: string;
};

const meta: Meta<DsKbdArgs> = {
  title: 'Glassline/gl-kbd',
  tags: ['autodocs'],
  decorators: [glassBackdrop],
  render: ({ size, label }) => html`<gl-kbd size="${size}"><kbd>${label}</kbd></gl-kbd>`,
  argTypes: {
    size: { control: { type: 'radio' }, options: ['sm', 'md'] },
    label: { control: 'text' },
  },
  args: { size: 'md', label: '⌘K' },
};

export default meta;
type Story = StoryObj<DsKbdArgs>;

export const Default: Story = {};
export const Small: Story = { args: { size: 'sm', label: 'Esc' } };
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:16px;font-family:var(--gl-alias-font-ui);font-size:14px;color:var(--gl-alias-text-main);">
      <div style="display:flex;align-items:center;gap:6px;">
        <span>Open command palette:</span>
        <gl-kbd><kbd>⌘</kbd></gl-kbd>
        <span>+</span>
        <gl-kbd><kbd>K</kbd></gl-kbd>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <span>Compact shortcut:</span>
        <gl-kbd size="sm"><kbd>Shift</kbd></gl-kbd>
        <span>+</span>
        <gl-kbd size="sm"><kbd>⌘</kbd></gl-kbd>
        <span>+</span>
        <gl-kbd size="sm"><kbd>P</kbd></gl-kbd>
      </div>
    </div>
  `,
};
