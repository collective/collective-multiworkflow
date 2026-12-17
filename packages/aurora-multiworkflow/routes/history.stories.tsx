import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRoutesStub } from 'react-router';
import type {
  HistoryEntry,
  WorkflowChainEntry,
} from '@plone-collective/multiworkflow';
import { expect } from '../.storybook/test';
import {
  CHAIN,
  HISTORY,
  PRIMARY_ONLY,
  SINGLE_WORKFLOW_HISTORY,
} from '../.storybook/fixtures';
import History from './history';

interface Args {
  history: HistoryEntry[];
  chain: WorkflowChainEntry[];
}

/**
 * The route at `/@@history/<path>`, with its loader's data from the story:
 * the app's loader asks the backend for them.
 */
function HistoryRoute({ history, chain }: Args) {
  const Stub = createRoutesStub([
    {
      path: '/@@history/*',
      Component: History,
      loader: () => ({
        title: 'Erica Ortegas',
        path: '/profiles/erica-ortegas',
        history,
        chain,
      }),
    },
  ]);
  return <Stub initialEntries={['/@@history/profiles/erica-ortegas']} />;
}

const meta = {
  title: 'History route',
  component: HistoryRoute,
  args: { history: HISTORY, chain: CHAIN },
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          "The view of `/@@history/<path>`, in place of the CMS UI's: the " +
          'history of the content, and its chain, for the titles of the ' +
          'workflows.',
      },
    },
  },
} satisfies Meta<typeof HistoryRoute>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Content in two workflows. */
export const MultipleWorkflows: Story = {
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('heading', { name: 'History of Erica Ortegas' }),
    ).toBeVisible();
    await expect(
      canvas.getByRole('columnheader', { name: 'Workflow' }),
    ).toBeVisible();
  },
};

/** Content in its primary workflow alone. */
export const SingleWorkflow: Story = {
  args: { history: SINGLE_WORKFLOW_HISTORY, chain: PRIMARY_ONLY },
  play: async ({ canvas }) => {
    await expect(
      await canvas.findByRole('heading', { name: 'History of Erica Ortegas' }),
    ).toBeVisible();
    await expect(
      canvas.queryByRole('columnheader', { name: 'Workflow' }),
    ).toBeNull();
  },
};
