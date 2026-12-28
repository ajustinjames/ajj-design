import { html, nothing } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-skeleton/ds-skeleton.js';

type DsSkeletonArgs = {
  shape: 'text' | 'block' | 'circle';
  width: string;
  height: string;
  animated: boolean;
};

const meta: Meta<DsSkeletonArgs> = {
  title: 'Hardline/hl-skeleton',
  tags: ['autodocs'],
  render: ({ shape, width, height, animated }) => html`
    <div style="width:320px;">
      <hl-skeleton
        shape="${shape}"
        width=${width || nothing}
        height=${height || nothing}
        ?animated="${animated}"
      ></hl-skeleton>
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

export const Text: Story = {};
export const Block: Story = { args: { shape: 'block' } };
export const Circle: Story = { args: { shape: 'circle' } };
export const Animated: Story = { args: { shape: 'block', animated: true } };
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:16px;width:320px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <hl-skeleton shape="circle"></hl-skeleton>
        <div style="flex:1;display:flex;flex-direction:column;gap:8px;">
          <hl-skeleton width="65%"></hl-skeleton>
          <hl-skeleton width="40%"></hl-skeleton>
        </div>
      </div>
      <hl-skeleton shape="block" height="64px"></hl-skeleton>
      <div style="display:flex;flex-direction:column;gap:6px;">
        <hl-skeleton></hl-skeleton>
        <hl-skeleton width="85%"></hl-skeleton>
      </div>
    </div>
  `,
};
