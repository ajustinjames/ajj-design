import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-breadcrumb/ds-breadcrumb.js';
import { paper } from './_paper.js';

const meta: Meta = {
  title: 'Inkline/il-breadcrumb',
  decorators: [paper],
  tags: ['autodocs'],
  render: () => html`
    <il-breadcrumb>
      <li><a href="/">Home</a></li>
      <li><a href="/culture">Culture</a></li>
      <li><a href="/culture/books">Books</a></li>
      <li aria-current="page">Reviews</li>
    </il-breadcrumb>
  `,
};
export default meta;
type Story = StoryObj;
export const Default: Story = {};
