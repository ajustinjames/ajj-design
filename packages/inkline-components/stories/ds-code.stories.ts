import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-code/ds-code.js';
import { paper } from './_paper.js';

const meta: Meta = {
  title: 'Inkline/il-code',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ inline, language, content }) => inline
    ? html`<p>Run <il-code inline>${content}</il-code> in your terminal.</p>`
    : html`<il-code language="${language}">${content}</il-code>`,
  argTypes: {
    inline: { control: 'boolean' },
    language: { control: 'text' },
    content: { control: 'text' },
  },
  args: { inline: false, language: 'typescript', content: 'const x: number = 42;' },
};
export default meta;
type Story = StoryObj;
export const Block: Story = {};
export const Inline: Story = { args: { inline: true, content: 'pnpm install' } };
export const WithLanguage: Story = { args: { language: 'bash', content: 'pnpm tokens:build' } };
