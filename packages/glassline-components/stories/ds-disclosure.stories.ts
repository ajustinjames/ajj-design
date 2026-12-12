import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-disclosure/ds-disclosure.js';
import { glassBackdrop } from './_glass-backdrop.js';

type DsDisclosureArgs = {
  variant: 'default' | 'bordered';
  open: boolean;
  disabled: boolean;
};

const renderDisclosure = ({ variant, open, disabled }: DsDisclosureArgs) => html`
  <div style="width:360px;">
    <gl-disclosure variant="${variant}" ?open=${open} ?disabled=${disabled}>
      <span slot="summary">Technical specifications</span>
      <p style="margin:0;">Framework-agnostic Web Component shell wrapping native details and summary semantics.</p>
    </gl-disclosure>
  </div>
`;

const meta: Meta<DsDisclosureArgs> = {
  title: 'Glassline/gl-disclosure',
  tags: ['autodocs'],
  decorators: [glassBackdrop],
  render: (args) => renderDisclosure(args),
  argTypes: {
    variant: { control: { type: 'radio' }, options: ['default', 'bordered'] },
    open: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: { variant: 'default', open: false, disabled: false },
};

export default meta;
type Story = StoryObj<DsDisclosureArgs>;

export const Default: Story = {};
export const Open: Story = { args: { open: true } };
export const Bordered: Story = { args: { variant: 'bordered', open: true } };
export const Disabled: Story = { args: { disabled: true } };
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:16px;">
      ${renderDisclosure({ variant: 'default', open: false, disabled: false })}
      ${renderDisclosure({ variant: 'default', open: true, disabled: false })}
      ${renderDisclosure({ variant: 'bordered', open: true, disabled: false })}
      ${renderDisclosure({ variant: 'bordered', open: false, disabled: true })}
    </div>
  `,
};
