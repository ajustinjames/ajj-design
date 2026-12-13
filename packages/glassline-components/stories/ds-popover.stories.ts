import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-popover/ds-popover.js';
import '../src/ds-btn/ds-btn.js';
import { glassBackdrop } from './_glass-backdrop.js';

type DsPopoverArgs = {
  placement: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end';
  variant: 'panel' | 'menu';
};

const meta: Meta<DsPopoverArgs> = {
  title: 'Glassline/gl-popover',
  tags: ['autodocs'],
  decorators: [glassBackdrop],
  argTypes: {
    placement: { control: { type: 'radio' }, options: ['bottom-start', 'bottom-end', 'top-start', 'top-end'] },
    variant: { control: { type: 'radio' }, options: ['panel', 'menu'] },
  },
  args: { placement: 'bottom-start', variant: 'menu' },
  render: ({ placement, variant }) => html`
    <div style="padding:48px 16px;">
      <gl-btn>
        <button popovertarget="story-pop-glassline" aria-haspopup="${variant === 'menu' ? 'menu' : 'dialog'}">Actions</button>
      </gl-btn>
      <gl-popover id="story-pop-glassline" placement="${placement}" variant="${variant}" role="${variant === 'menu' ? 'menu' : 'region'}">
        ${variant === 'menu'
          ? html`
              <button role="menuitem">Duplicate</button>
              <button role="menuitem">Rename</button>
              <hr />
              <button role="menuitem">Archive</button>
            `
          : html`<p style="margin:0;max-width:220px;">Anchored popover panel rendered in the browser top layer.</p>`}
      </gl-popover>
    </div>
  `,
};

export default meta;
type Story = StoryObj<DsPopoverArgs>;

export const Menu: Story = { args: { variant: 'menu' } };
export const Panel: Story = { args: { variant: 'panel' } };
