import { html } from 'lit';
import type { Meta, StoryObj } from '@storybook/web-components';
import '../src/ds-card/ds-card.js';
import { paper } from './_paper.js';

type DsCardArgs = { elevation: 1 | 2 | 3; withHeader: boolean };

const renderCard = (elevation: 1 | 2 | 3, withHeader = false) => html`
  <il-card elevation="${elevation}" style="max-width:260px;">
    ${withHeader ? html`<strong slot="header">${["The brief", "The feature", "The long read"][elevation - 1]}</strong>` : ''}
    <p style="margin:0;">${["A hairline frame for everyday modules.", "A heavier ink rule sets a lead story apart.", "A double rule frames the front-page box."][elevation - 1]}</p>
  </il-card>
`;

const meta: Meta<DsCardArgs> = {
  title: 'Inkline/il-card',
  decorators: [paper],
  tags: ['autodocs'],
  render: ({ elevation, withHeader }) => renderCard(elevation, withHeader),
  argTypes: {
    elevation: { control: { type: 'radio' }, options: [1, 2, 3] },
    withHeader: { control: 'boolean' },
  },
  args: { elevation: 1, withHeader: false },
};

export default meta;
type Story = StoryObj<DsCardArgs>;

export const Elevation1: Story = { args: { elevation: 1 } };
export const Elevation2: Story = { args: { elevation: 2 } };
export const Elevation3: Story = { args: { elevation: 3 } };
export const WithHeader: Story = { args: { elevation: 1, withHeader: true } };
export const AllElevations: Story = {
  render: () => html`
    <div style="display:flex;gap:20px;align-items:flex-start;">
      ${renderCard(1, true)}
      ${renderCard(2, true)}
      ${renderCard(3, true)}
    </div>
  `,
};
export const HoverState: Story = {
  args: { elevation: 1 },
  parameters: { pseudo: { hover: true } },
};
