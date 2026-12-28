import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-skeleton/ds-skeleton.js';
import { paper } from './_paper.js';

type DsSkeletonArgs = {
  shape: 'text' | 'block' | 'circle';
  width: string;
  height: string;
  animated: boolean;
};

const meta: Meta<DsSkeletonArgs> = {
  title: 'Inkline/il-skeleton',
  tags: ['autodocs'],
  decorators: [paper],
  render: ({ shape, width, height, animated }) => html`
    <il-skeleton
      shape="${shape}"
      width="${width || ''}"
      height="${height || ''}"
      ?animated=${animated}
    ></il-skeleton>
  `,
  argTypes: {
    shape: { control: { type: 'radio' }, options: ['text', 'block', 'circle'] },
    width: { control: 'text' },
    height: { control: 'text' },
    animated: { control: 'boolean' },
  },
  args: { shape: 'text', width: '240px', height: '', animated: false },
};

export default meta;
type Story = StoryObj<DsSkeletonArgs>;

export const Text: Story = {};
export const Block: Story = { args: { shape: 'block', width: '320px', height: '80px' } };
export const Circle: Story = { args: { shape: 'circle', width: '48px', height: '48px' } };
export const Animated: Story = { args: { shape: 'block', width: '280px', height: '48px', animated: true } };
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:16px;width:320px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <il-skeleton shape="circle"></il-skeleton>
        <div style="flex:1;display:flex;flex-direction:column;gap:8px;">
          <il-skeleton shape="text" width="70%"></il-skeleton>
          <il-skeleton shape="text" width="45%"></il-skeleton>
        </div>
      </div>
      <il-skeleton shape="block" height="64px"></il-skeleton>
      <il-skeleton shape="text"></il-skeleton>
      <il-skeleton shape="text" width="85%"></il-skeleton>
    </div>
  `,
};
