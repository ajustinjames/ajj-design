import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-segmented-control/ds-segmented-control.js';
import '../src/ds-segment/ds-segment.js';
import { paper } from './_paper.js';

type DsSegmentedArgs = {
  size: 'sm' | 'md';
  fullWidth: boolean;
  disabled: boolean;
};

const renderSegmented = ({ size, fullWidth, disabled }: DsSegmentedArgs, groupName = 'seg-story') => html`
  <div style="width:320px;">
    <il-segmented-control size="${size}" ?full-width=${fullWidth} ?disabled=${disabled} aria-label="Time range">
      <il-segment>
        <input type="radio" name="${groupName}" id="${groupName}-day" value="day" checked ?disabled=${disabled} />
        <label for="${groupName}-day">Day</label>
      </il-segment>
      <il-segment>
        <input type="radio" name="${groupName}" id="${groupName}-week" value="week" ?disabled=${disabled} />
        <label for="${groupName}-week">Week</label>
      </il-segment>
      <il-segment>
        <input type="radio" name="${groupName}" id="${groupName}-month" value="month" ?disabled=${disabled} />
        <label for="${groupName}-month">Month</label>
      </il-segment>
    </il-segmented-control>
  </div>
`;

const meta: Meta<DsSegmentedArgs> = {
  title: 'Inkline/il-segmented-control',
  tags: ['autodocs'],
  decorators: [paper],
  render: (args) => renderSegmented(args),
  argTypes: {
    size: { control: { type: 'radio' }, options: ['sm', 'md'] },
    fullWidth: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
  args: { size: 'md', fullWidth: false, disabled: false },
};

export default meta;
type Story = StoryObj<DsSegmentedArgs>;

export const Default: Story = {};
export const Small: Story = { args: { size: 'sm' } };
export const FullWidth: Story = { args: { fullWidth: true } };
export const Disabled: Story = { args: { disabled: true } };
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:16px;">
      ${renderSegmented({ size: 'md', fullWidth: false, disabled: false }, 'seg-md')}
      ${renderSegmented({ size: 'sm', fullWidth: false, disabled: false }, 'seg-sm')}
      ${renderSegmented({ size: 'md', fullWidth: true, disabled: false }, 'seg-full')}
      ${renderSegmented({ size: 'md', fullWidth: false, disabled: true }, 'seg-dis')}
    </div>
  `,
};
