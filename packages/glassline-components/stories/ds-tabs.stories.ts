import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-tabs/ds-tabs.js';
import { glassBackdrop } from './_glass-backdrop.js';

type DsTabsArgs = {
  variant: 'line' | 'enclosed';
  size: 'sm' | 'md';
};

const renderTabs = ({ variant, size }: DsTabsArgs, id = 'tabs-story') => {
  const onSelect = (e: Event) => {
    const btn = e.currentTarget as HTMLButtonElement;
    const host = btn.closest('gl-tabs');
    if (!host) return;
    const targetId = btn.getAttribute('aria-controls');
    for (const tab of host.querySelectorAll<HTMLElement>('[role="tab"]')) {
      const selected = tab === btn;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    for (const panel of host.querySelectorAll<HTMLElement>('[role="tabpanel"]')) {
      panel.hidden = panel.id !== targetId;
    }
  };
  return html`
    <div style="width:420px;max-width:100%;">
      <gl-tabs variant="${variant}" size="${size}" label="Documentation sections">
        <button slot="tab" role="tab" id="${id}-t1" aria-selected="true" aria-controls="${id}-p1" @click=${onSelect}>Overview</button>
        <button slot="tab" role="tab" id="${id}-t2" aria-selected="false" aria-controls="${id}-p2" tabindex="-1" @click=${onSelect}>Tokens</button>
        <button slot="tab" role="tab" id="${id}-t3" aria-selected="false" aria-controls="${id}-p3" tabindex="-1" @click=${onSelect}>Usage</button>
        <div role="tabpanel" id="${id}-p1" aria-labelledby="${id}-t1">Overview panel content.</div>
        <div role="tabpanel" id="${id}-p2" aria-labelledby="${id}-t2" hidden>Token reference panel content.</div>
        <div role="tabpanel" id="${id}-p3" aria-labelledby="${id}-t3" hidden>Usage guidelines panel content.</div>
      </gl-tabs>
    </div>
  `;
};

const meta: Meta<DsTabsArgs> = {
  title: 'Glassline/gl-tabs',
  tags: ['autodocs'],
  decorators: [glassBackdrop],
  render: (args) => renderTabs(args),
  argTypes: {
    variant: { control: { type: 'radio' }, options: ['line', 'enclosed'] },
    size: { control: { type: 'radio' }, options: ['sm', 'md'] },
  },
  args: { variant: 'line', size: 'md' },
};

export default meta;
type Story = StoryObj<DsTabsArgs>;

export const Line: Story = { args: { variant: 'line' } };
export const Enclosed: Story = { args: { variant: 'enclosed' } };
export const Small: Story = { args: { size: 'sm' } };
export const States: Story = {
  render: () => html`
    <div style="display:flex;flex-direction:column;gap:20px;">
      ${renderTabs({ variant: 'line', size: 'md' }, 't-line')}
      ${renderTabs({ variant: 'enclosed', size: 'md' }, 't-enc')}
      ${renderTabs({ variant: 'line', size: 'sm' }, 't-sm')}
    </div>
  `,
};
