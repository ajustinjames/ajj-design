import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-kbd/ds-kbd.js';
import { paper } from './_paper.js';

type DsKbdArgs = {
  size: 'sm' | 'md';
  label: string;
};

const meta: Meta<DsKbdArgs> = {
  title: 'Inkline/il-kbd',
  tags: ['autodocs'],
  decorators: [paper],
  render: ({ size, label }) => html`<il-kbd size="${size}"><kbd>${label}</kbd></il-kbd>`,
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
export const Combination: Story = {
  render: () => html`
    <p style="margin:0;">
      Press <il-kbd><kbd>⌘</kbd></il-kbd> + <il-kbd><kbd>Shift</kbd></il-kbd> + <il-kbd><kbd>P</kbd></il-kbd> to open the archive index.
    </p>
  `,
};
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:16px;">
      <div style="display:flex;align-items:center;gap:8px;">
        <il-kbd><kbd>⌘</kbd></il-kbd>
        <il-kbd><kbd>K</kbd></il-kbd>
        <il-kbd><kbd>Enter</kbd></il-kbd>
        <il-kbd>Tab</il-kbd>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <il-kbd size="sm"><kbd>Ctrl</kbd></il-kbd>
        <il-kbd size="sm"><kbd>S</kbd></il-kbd>
        <il-kbd size="sm"><kbd>Esc</kbd></il-kbd>
      </div>
    </div>
  `,
};
