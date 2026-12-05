import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-btn/ds-btn.js';
import '../src/ds-tooltip/ds-tooltip.js';
import { paper } from './_paper.js';

const meta: Meta = {
  title: 'Inkline/il-tooltip',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ placement, content }) => html`
    <div style="padding:60px;display:inline-block;">
      <il-btn variant="default" size="sm">
        <button id="tooltip-anchor" type="button">Corrections policy</button>
      </il-btn>
      <il-tooltip for="tooltip-anchor" placement="${placement}">${content}</il-tooltip>
    </div>
  `,
  argTypes: {
    placement: { control: { type: 'select' }, options: ['top', 'bottom', 'left', 'right'] },
    content: { control: 'text' },
  },
  args: { placement: 'top', content: 'How we correct errors in our reporting' },
};

export default meta;
type Story = StoryObj;
export const Top: Story = { args: { placement: 'top' } };
export const Bottom: Story = { args: { placement: 'bottom' } };
