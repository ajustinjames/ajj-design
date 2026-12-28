import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-kbd/ds-kbd.js';

type DsKbdArgs = {
  size: 'sm' | 'md';
  label: string;
};

const meta: Meta<DsKbdArgs> = {
  title: 'Hardline/hl-kbd',
  tags: ['autodocs'],
  render: ({ size, label }) => html`<hl-kbd size="${size}"><kbd>${label}</kbd></hl-kbd>`,
  argTypes: {
    size: { control: { type: 'radio' }, options: ['sm', 'md'] },
    label: { control: 'text' },
  },
  args: { size: 'md', label: 'Ctrl' },
};

export default meta;
type Story = StoryObj<DsKbdArgs>;

export const Default: Story = {};
export const Small: Story = { args: { size: 'sm', label: 'K' } };
export const Chord: Story = {
  render: () => html`
    <span style="display:inline-flex;align-items:center;gap:4px;font-family:var(--hl-alias-font-ui, sans-serif);font-size:14px;">
      Press <hl-kbd><kbd>⌘</kbd></hl-kbd> + <hl-kbd><kbd>Shift</kbd></hl-kbd> + <hl-kbd><kbd>P</kbd></hl-kbd>
    </span>
  `,
};
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:12px;">
      <div style="display:flex;align-items:center;gap:6px;">
        <hl-kbd><kbd>Ctrl</kbd></hl-kbd>
        <hl-kbd><kbd>K</kbd></hl-kbd>
        <hl-kbd><kbd>Enter</kbd></hl-kbd>
      </div>
      <div style="display:flex;align-items:center;gap:6px;">
        <hl-kbd size="sm"><kbd>⌘</kbd></hl-kbd>
        <hl-kbd size="sm"><kbd>S</kbd></hl-kbd>
        <hl-kbd size="sm"><kbd>Esc</kbd></hl-kbd>
      </div>
    </div>
  `,
};
