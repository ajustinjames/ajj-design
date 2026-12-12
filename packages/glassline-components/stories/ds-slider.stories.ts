import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-slider/ds-slider.js';
import { glassBackdrop } from './_glass-backdrop.js';

type DsSliderArgs = {
  size: 'sm' | 'md';
  showTicks: boolean;
  disabled: boolean;
  value: number;
};

const renderSlider = ({ size, showTicks, disabled, value }: DsSliderArgs, id = 'sl-story') => html`
  <div style="width:280px;">
    <gl-slider size="${size}" ?show-ticks=${showTicks} ?disabled=${disabled}>
      <label slot="label" for="${id}">Level</label>
      <input id="${id}" type="range" min="0" max="100" step="10" value="${value}" ?disabled=${disabled} />
      <output slot="value" for="${id}">${value}%</output>
    </gl-slider>
  </div>
`;

const meta: Meta<DsSliderArgs> = {
  title: 'Glassline/gl-slider',
  tags: ['autodocs'],
  decorators: [glassBackdrop],
  render: (args) => renderSlider(args),
  argTypes: {
    size: { control: { type: 'radio' }, options: ['sm', 'md'] },
    showTicks: { control: 'boolean' },
    disabled: { control: 'boolean' },
    value: { control: { type: 'range', min: 0, max: 100, step: 10 } },
  },
  args: { size: 'md', showTicks: false, disabled: false, value: 40 },
};

export default meta;
type Story = StoryObj<DsSliderArgs>;

export const Default: Story = {};
export const WithTicks: Story = { args: { showTicks: true, value: 60 } };
export const Small: Story = { args: { size: 'sm', value: 70 } };
export const Disabled: Story = { args: { disabled: true, value: 30 } };
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:20px;">
      ${renderSlider({ size: 'md', showTicks: false, disabled: false, value: 40 }, 'sl-md')}
      ${renderSlider({ size: 'md', showTicks: true, disabled: false, value: 60 }, 'sl-ticks')}
      ${renderSlider({ size: 'sm', showTicks: false, disabled: false, value: 70 }, 'sl-sm')}
      ${renderSlider({ size: 'md', showTicks: false, disabled: true, value: 30 }, 'sl-dis')}
    </div>
  `,
};
