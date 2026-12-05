import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-divider/ds-divider.js';
import { paper } from './_paper.js';

const meta: Meta = {
  title: 'Inkline/il-divider',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ orientation, tone }) => html`
    <div style="${orientation === 'vertical' ? 'display:flex;height:60px;gap:16px;align-items:center;' : 'width:280px;display:flex;flex-direction:column;gap:8px;'}">
      <span>World</span>
      <il-divider orientation="${orientation}" tone="${tone}"></il-divider>
      <span>Arts</span>
    </div>
  `,
  argTypes: {
    orientation: { control: { type: 'radio' }, options: ['horizontal', 'vertical'] },
    tone: { control: { type: 'radio' }, options: ['default', 'muted'] },
  },
  args: { orientation: 'horizontal', tone: 'default' },
};
export default meta;
type Story = StoryObj;
export const Horizontal: Story = {};
export const Vertical: Story = { args: { orientation: 'vertical' } };
export const Muted: Story = { args: { tone: 'muted' } };
export const DoubleRule: Story = {
  render: () => html`
    <div style="width:280px;display:flex;flex-direction:column;gap:8px;">
      <span>Front page</span>
      <il-divider style="--il-divider-style: double; --il-divider-width: 3px;"></il-divider>
      <span>Inside</span>
    </div>
  `,
};
