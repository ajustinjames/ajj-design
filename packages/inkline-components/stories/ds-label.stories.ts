import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-label/ds-label.js';
import { paper } from './_paper.js';

type DsLabelArgs = { tone: 'default' | 'muted' | 'accent'; text: string };

const meta: Meta<DsLabelArgs> = {
  title: 'Inkline/il-label',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ tone, text }) => html`<il-label tone="${tone}">${text}</il-label>`,
  argTypes: {
    tone: { control: { type: 'radio' }, options: ['default', 'muted', 'accent'] },
    text: { control: 'text' },
  },
  args: { tone: 'default', text: 'Email address' },
};

export default meta;
type Story = StoryObj<DsLabelArgs>;

export const Default: Story = { args: { tone: 'default' } };
export const Muted: Story = { args: { tone: 'muted' } };
export const Accent: Story = { args: { tone: 'accent' } };
export const AllTones: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:8px;">
      <il-label tone="default">Default Label</il-label>
      <il-label tone="muted">Muted Label</il-label>
      <il-label tone="accent">Accent Label</il-label>
    </div>
  `,
};
export const PairedWithInput: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:4px;width:240px;">
      <il-label id="lbl-demo" for="inp-demo">Email address</il-label>
    </div>
  `,
};
