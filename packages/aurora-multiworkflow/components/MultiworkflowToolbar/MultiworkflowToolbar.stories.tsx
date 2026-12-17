import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRoutesStub, useLocation } from 'react-router';
import {
  Pluggable,
  PluggablesProvider,
} from '@plone/layout/components/Pluggable';
import type { SlotComponentProps } from '@plone/layout/slots/SlotRenderer';
import type { WorkflowChainEntry } from '@plone-collective/multiworkflow';
import { expect, within } from '../../.storybook/test';
import { CHAIN, PRIMARY_ONLY } from '../../.storybook/fixtures';
import { MultiworkflowToolbar } from './MultiworkflowToolbar';

type Content = NonNullable<SlotComponentProps['content']>;

const CONTENT = {
  '@id': 'http://localhost:8080/Plone/profiles/erica-ortegas',
  '@type': 'Document',
  title: 'Erica Ortegas',
  '@components': { actions: { object: [{ id: 'edit', title: 'Edit' }] } },
} as unknown as Content;

/** The toolbar's pluggable, and the slot component, as the page has them. */
function Page() {
  const location = useLocation();
  return (
    <PluggablesProvider>
      <nav aria-label="Toolbar">
        <Pluggable name="toolbar-top" />
      </nav>
      <MultiworkflowToolbar content={CONTENT} location={location} />
    </PluggablesProvider>
  );
}

/**
 * The page of a content item, and the add-on's resource route, which answers
 * the story's chain: what the app's routes do, in memory.
 */
function ToolbarOnAPage({ chain }: { chain: WorkflowChainEntry[] }) {
  const Stub = createRoutesStub([
    { path: '/profiles/erica-ortegas', Component: Page },
    {
      path: '/@multiworkflow/*',
      loader: () => ({ chain }),
      action: () => ({ ok: true }),
    },
  ]);
  return <Stub initialEntries={['/profiles/erica-ortegas']} />;
}

const meta = {
  title: 'MultiworkflowToolbar',
  component: ToolbarOnAPage,
  args: { chain: CHAIN },
  parameters: {
    docs: {
      description: {
        component:
          'The slot component that plugs the menu of the additional ' +
          "workflows in the toolbar, for the page's content: it reads the " +
          'chain from `/@multiworkflow/<path>`, and runs a transition through ' +
          'it.',
      },
    },
  },
} satisfies Meta<typeof ToolbarOnAPage>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Content with an additional workflow: the menu is in the toolbar. */
export const WithAdditionalWorkflows: Story = {
  play: async ({ canvas }) => {
    const toolbar = canvas.getByRole('navigation', { name: 'Toolbar' });
    await expect(
      await within(toolbar).findByRole('button', {
        name: 'Additional workflows',
      }),
    ).toBeVisible();
  },
};

/** Content in its primary workflow alone: the toolbar has no such menu. */
export const PrimaryWorkflowOnly: Story = {
  args: { chain: PRIMARY_ONLY },
  play: async ({ canvas }) => {
    const toolbar = canvas.getByRole('navigation', { name: 'Toolbar' });
    await expect(
      within(toolbar).queryByRole('button', { name: 'Additional workflows' }),
    ).toBeNull();
  },
};
