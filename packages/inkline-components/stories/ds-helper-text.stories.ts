import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-helper-text/ds-helper-text.js';
import { paper } from './_paper.js';

const fieldStyle = [
  'font-family:var(--il-alias-font-text, \'Source Serif 4\', Georgia, serif)',
  'font-size:var(--il-alias-type-ui-size, 1rem)',
  'line-height:1.4',
  'color:var(--il-alias-text-main, #1C1A17)',
  'background:var(--il-alias-input-bg, #FBF8F2)',
  'border:1px solid var(--il-alias-input-border, #7D7567)',
  'border-radius:0',
  'padding:8px 10px',
].join(';');

const meta: Meta = {
  title: 'Inkline/il-helper-text',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ text }) => html`
    <div style="display:flex;flex-direction:column;gap:4px;width:280px;">
      <input id="demo-input" type="text" placeholder="Ada Lovelace" style="${fieldStyle}" />
      <il-helper-text for="demo-input">${text}</il-helper-text>
    </div>
  `,
  argTypes: { text: { control: 'text' } },
  args: { text: 'Your byline appears exactly as typed, up to 40 characters.' },
};

export default meta;
type Story = StoryObj;
export const Default: Story = {};
