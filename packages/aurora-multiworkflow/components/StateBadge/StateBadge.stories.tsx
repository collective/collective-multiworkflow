import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from '../../.storybook/test';
import { MEMBERSHIP, REVIEW } from '../../.storybook/fixtures';
import { StateBadge } from './StateBadge';

const meta = {
  title: 'StateBadge',
  component: StateBadge,
  parameters: {
    docs: {
      description: {
        component:
          "A small label with one workflow's current state, for listings " +
          'and views. It renders from a chain entry of the `@workflow` ' +
          'payload, or from a `workflow_states` value, which content and ' +
          'catalog summaries carry.',
      },
    },
  },
} satisfies Meta<typeof StateBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

/** From a chain entry: the state's title, and the workflow's as a tooltip. */
export const FromChainEntry: Story = {
  args: { entry: MEMBERSHIP },
  play: async ({ canvas }) => {
    const badge = canvas.getByText('Active');
    await expect(badge).toHaveAttribute(
      'data-workflow',
      MEMBERSHIP.workflow_id,
    );
    await expect(badge).toHaveAttribute('title', 'Membership');
  },
};

/** From a `workflow_states` value, with its translated label. */
export const FromValue: Story = {
  args: {
    value: 'foundation_member_workflow|lapsed',
    label: 'Membership: Lapsed',
  },
  play: async ({ canvas }) => {
    const badge = canvas.getByText('Membership: Lapsed');
    await expect(badge).toHaveAttribute('data-state', 'lapsed');
  },
};

/** From a value without a label: the state id. */
export const FromValueWithoutLabel: Story = {
  args: { value: 'review_workflow|approved' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('approved')).toBeVisible();
  },
};

/** Several badges side by side, as a listing shows them. */
export const InAListing: Story = {
  args: { entry: MEMBERSHIP },
  render: () => (
    <p style={{ display: 'flex', gap: '0.5rem' }}>
      <StateBadge entry={MEMBERSHIP} />
      <StateBadge entry={REVIEW} />
    </p>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Active')).toBeVisible();
    await expect(canvas.getByText('Approved')).toBeVisible();
  },
};
