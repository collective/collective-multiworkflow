import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from '../../.storybook/test';
import {
  CHAIN,
  HISTORY,
  PRIMARY_ONLY,
  SINGLE_WORKFLOW_HISTORY,
} from '../../.storybook/fixtures';
import { HistoryView } from './HistoryView';

const meta = {
  title: 'HistoryView',
  component: HistoryView,
  args: {
    title: 'Erica Ortegas',
    path: '/profiles/erica-ortegas',
    history: HISTORY,
    chain: CHAIN,
  },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'The history of a content item, at `/@@history/<path>`. Each ' +
          'workflow is threaded through its own states; when the history ' +
          'spans more than one workflow, a column names the workflow of ' +
          'each entry.',
      },
    },
  },
} satisfies Meta<typeof HistoryView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Content in two workflows: the Workflow column names each entry's. */
export const MultipleWorkflows: Story = {
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('columnheader', { name: 'Workflow' }),
    ).toBeVisible();
    await expect(canvas.getByText('(Pending → Active)')).toBeVisible();
    await expect(canvas.getByText('(Private → Published)')).toBeVisible();
    await expect(canvas.queryByText(/undefined/)).toBeNull();
  },
};

/** Content in its primary workflow alone: no Workflow column. */
export const SingleWorkflow: Story = {
  args: { history: SINGLE_WORKFLOW_HISTORY, chain: PRIMARY_ONLY },
  play: async ({ canvas }) => {
    await expect(
      canvas.queryByRole('columnheader', { name: 'Workflow' }),
    ).toBeNull();
  },
};

/** Content without history. */
export const Empty: Story = {
  args: { history: [], chain: [] },
  play: async ({ canvas }) => {
    await expect(
      canvas.getByText('This item has no history yet.'),
    ).toBeVisible();
  },
};
