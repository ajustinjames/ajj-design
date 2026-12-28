import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-skeleton/ds-skeleton.js';
import { glassBackdrop } from './_glass-backdrop.js';

type DsSkeletonArgs = {
  shape: 'text' | 'block' | 'circle';
  width: string;
  height: string;
  animated: boolean;
};

const meta: Meta<DsSkeletonArgs> = {
  title: 'Glassline/gl-skeleton',
  tags: ['autodocs'],
  decorators: [glassBackdrop],
  render: ({ shape, width, height, animated }) => html`
    <div style="width:280px;">
      <gl-skeleton
        shape="${shape}"
        width="${width}"
        height="${height}"
        ?animated=${animated}
      ></gl-skeleton>
    </div>
  `,
  argTypes: {
    shape: { control: { type: 'radio' }, options: ['text', 'block', 'circle'] },
    width: { control: 'text' },
    height: { control: 'text' },
    animated: { control: 'boolean' },
  },
  args: { shape: 'text', width: '', height: '', animated: false },
};

export default meta;
type Story = StoryObj<DsSkeletonArgs>;

export const Text: Story = { args: { shape: 'text' } };
export const Block: Story = { args: { shape: 'block', height: '72px' } };
export const Circle: Story = { args: { shape: 'circle', width: '48px', height: '48px' } };
export const Animated: Story = { args: { shape: 'block', animated: true } };
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:12px;width:320px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <gl-skeleton shape="circle" width="44px" height="44px"></gl-skeleton>
        <div style="flex:1;display:flex;flex-direction:column;gap:8px;">
          <gl-skeleton width="65%"></gl-skeleton>
          <gl-skeleton width="40%"></gl-skeleton>
        </div>
      </div>
      <gl-skeleton shape="block" height="80px"></gl-skeleton>
      <gl-skeleton width="90%" animated></gl-skeleton>
    </div>
  `,
};
