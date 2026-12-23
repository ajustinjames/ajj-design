import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-popover/ds-popover.js';
import '../src/ds-btn/ds-btn.js';
import { paper } from './_paper.js';

type DsPopoverArgs = {
  placement: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  variant: 'panel' | 'menu';
};

const meta: Meta<DsPopoverArgs> = {
  title: 'Inkline/il-popover',
  tags: ['autodocs'],
  decorators: [paper],
  argTypes: {
    placement: { control: { type: 'radio' }, options: ['bottom-start', 'bottom-end', 'top-start', 'top-end'] },
    variant: { control: { type: 'radio' }, options: ['panel', 'menu'] },
  },
  args: { placement: 'bottom-start', variant: 'menu' },
  render: ({ placement, variant }) => html`
    <div style="padding:48px 16px;">
      <il-btn>
        <button popovertarget="story-pop-inkline" aria-haspopup="${variant === 'menu' ? 'menu' : 'dialog'}">Actions</button>
      </il-btn>
      <il-popover id="story-pop-inkline" placement="${placement}" variant="${variant}" role="${variant === 'menu' ? 'menu' : 'region'}">
        ${variant === 'menu'
          ? html`
              <button role="menuitem">Duplicate</button>
              <button role="menuitem">Rename</button>
              <hr />
              <button role="menuitem">Archive</button>
            `
          : html`<p style="margin:0;max-width:220px;">Anchored popover panel rendered in the browser top layer.</p>`}
      </il-popover>
    </div>
  `,
};

export default meta;
type Story = StoryObj<DsPopoverArgs>;

export const Menu: Story = { args: { variant: 'menu' } };
export const Panel: Story = { args: { variant: 'panel' } };
