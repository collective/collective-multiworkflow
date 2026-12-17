import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import {
  CHAIN,
  CHAIN_WITH_TWO,
  HISTORY,
  MEMBERSHIP,
} from './.storybook/fixtures';
import { HistoryView } from './components/HistoryView/HistoryView';
import { StateBadge } from './components/StateBadge/StateBadge';
import { WorkflowMenu } from './components/WorkflowMenu/WorkflowMenu';

describe('accessibility', () => {
  it('has no violations in the history of content in two workflows', async () => {
    const { container } = render(
      <HistoryView
        title="Erica Ortegas"
        path="/profiles/erica-ortegas"
        history={HISTORY}
        chain={CHAIN}
      />,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it('has no violations in the state badges', async () => {
    const { container } = render(
      <p>
        <StateBadge entry={MEMBERSHIP} />
        <StateBadge value="review_workflow|approved" label="Review: Approved" />
      </p>,
    );
    expect((await axe(container)).violations).toEqual([]);
  });

  it('has no violations in the open toolbar menu', async () => {
    render(<WorkflowMenu chain={CHAIN_WITH_TWO} onTransition={vi.fn()} />);
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: 'Additional workflows' }));
    await screen.findByRole('menu', { name: 'Additional workflows' });
    // The menu opens in a popover at the end of the body, outside the
    // landmarks a page would have: `region` is about the test's page.
    const results = await axe(document.body, {
      rules: { region: { enabled: false } },
    });
    expect(results.violations).toEqual([]);
  });
});
