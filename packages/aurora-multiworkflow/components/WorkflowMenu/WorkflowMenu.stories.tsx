import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, within } from '../../.storybook/test';
import { CHAIN, CHAIN_WITH_TWO } from '../../.storybook/fixtures';
import { WorkflowMenu } from './WorkflowMenu';

const meta = {
  title: 'WorkflowMenu',
  component: WorkflowMenu,
  args: { chain: CHAIN, onTransition: fn() },
  parameters: {
    docs: {
      description: {
        component:
          'The toolbar menu of the additional workflows: the state of each, ' +
          'and the transitions the user may run. The toolbar of a content ' +
          'item shows it after the More menu, which keeps the primary ' +
          'workflow.',
      },
    },
  },
} satisfies Meta<typeof WorkflowMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * One additional workflow: open the menu, then the state, and pick a
 * transition.
 */
export const OneWorkflow: Story = {
  play: async ({ canvas, userEvent, args }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Additional workflows' }),
    );
    const body = within(document.body);
    await expect(await body.findByText('Membership')).toBeVisible();
    await userEvent.click(
      body.getByRole('menuitem', { name: 'Membership Active' }),
    );
    await userEvent.click(await body.findByRole('menuitem', { name: 'Lapse' }));
    await expect(args.onTransition).toHaveBeenCalledWith('lapse');
  },
};

/**
 * Two additional workflows. The user may run no transition of the second,
 * so its state is shown, but disabled.
 */
export const TwoWorkflows: Story = {
  args: { chain: CHAIN_WITH_TWO },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Additional workflows' }),
    );
    const body = within(document.body);
    await expect(
      await body.findByRole('menuitem', { name: 'Review Approved' }),
    ).toHaveAttribute('aria-disabled', 'true');
  },
};

/** While a transition runs: every state is disabled. */
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(
      canvas.getByRole('button', { name: 'Additional workflows' }),
    );
    const body = within(document.body);
    await expect(
      await body.findByRole('menuitem', { name: 'Membership Active' }),
    ).toHaveAttribute('aria-disabled', 'true');
  },
};
