import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-textarea/ds-textarea.js';
import { glassBackdrop } from './_glass-backdrop.js';

type DsTextareaArgs = {
  state: 'default' | 'error' | 'success';
  resize: 'vertical' | 'none' | 'both';
  disabled: boolean;
};

const renderTextarea = ({ state, resize, disabled }: DsTextareaArgs, id = 'ta-story') => html`
  <div style="width:320px;">
    <gl-textarea state="${state}" resize="${resize}" ?disabled=${disabled} label-for="${id}">
      <label slot="label">Notes</label>
      <textarea id="${id}" rows="4" ?disabled=${disabled} placeholder="Enter observations..."></textarea>
    </gl-textarea>
  </div>
`;

const meta: Meta<DsTextareaArgs> = {
  title: 'Glassline/gl-textarea',
  tags: ['autodocs'],
  decorators: [glassBackdrop],
  render: (args) => renderTextarea(args),
  argTypes: {
    state: { control: { type: 'radio' }, options: ['default', 'error', 'success'] },
    resize: { control: { type: 'radio' }, options: ['vertical', 'none', 'both'] },
    disabled: { control: 'boolean' },
  },
  args: { state: 'default', resize: 'vertical', disabled: false },
};

export default meta;
type Story = StoryObj<DsTextareaArgs>;

export const Default: Story = {};
export const Error: Story = { args: { state: 'error' } };
export const Success: Story = { args: { state: 'success' } };
export const Disabled: Story = { args: { disabled: true } };
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:16px;">
      ${renderTextarea({ state: 'default', resize: 'vertical', disabled: false }, 'ta-default')}
      ${renderTextarea({ state: 'error', resize: 'vertical', disabled: false }, 'ta-error')}
      ${renderTextarea({ state: 'success', resize: 'none', disabled: false }, 'ta-success')}
      ${renderTextarea({ state: 'default', resize: 'none', disabled: true }, 'ta-disabled')}
    </div>
  `,
};
