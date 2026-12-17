import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import {
  CHAIN,
  HISTORY,
  PRIMARY_ONLY,
  SINGLE_WORKFLOW_HISTORY,
} from '../../.storybook/fixtures';
import { HistoryView } from './HistoryView';

function renderView(props: Partial<Parameters<typeof HistoryView>[0]> = {}) {
  return render(
    <HistoryView
      title="Erica Ortegas"
      path="/profiles/erica-ortegas"
      history={HISTORY}
      chain={CHAIN}
      {...props}
    />,
  );
}

describe('HistoryView', () => {
  it('names the content, and links back to it', () => {
    renderView();
    expect(
      screen.getByRole('heading', { name: 'History of Erica Ortegas' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Back to content' }),
    ).toHaveAttribute('href', '/profiles/erica-ortegas');
  });

  it('threads each workflow through its own states', () => {
    renderView();
    const rows = screen.getAllByRole('row').slice(1);
    // Newest first: the membership workflow came from Pending, not from the
    // Published of the publication workflow's entry below it.
    expect(rows[0]).toHaveTextContent('Activate (Pending → Active)');
    expect(rows[1]).toHaveTextContent('Publish (Private → Published)');
    expect(rows[3]).toHaveTextContent('Create (Pending)');
    expect(rows[4]).toHaveTextContent('Create (Private)');
    expect(screen.queryByText(/undefined/)).not.toBeInTheDocument();
  });

  it('names the workflow of each entry when the history spans several', () => {
    renderView();
    expect(
      screen.getByRole('columnheader', { name: 'Workflow' }),
    ).toBeInTheDocument();
    const [activate, publish, edited] = screen.getAllByRole('row').slice(1);
    expect(within(activate).getByText('Membership')).toBeInTheDocument();
    expect(
      within(publish).getByText('Simple Publication Workflow'),
    ).toBeInTheDocument();
    // A versioning entry belongs to no workflow, and makes no change of state.
    expect(edited).toHaveTextContent(/^Edited/);
    expect(edited).toHaveAttribute('data-type', 'versioning');
  });

  it('names a workflow by its id when the chain lacks its title', () => {
    renderView({ chain: [] });
    expect(
      screen.getAllByText('foundation_member_workflow').length,
    ).toBeGreaterThan(0);
  });

  it('has no Workflow column for a single workflow', () => {
    renderView({ history: SINGLE_WORKFLOW_HISTORY, chain: PRIMARY_ONLY });
    expect(
      screen.queryByRole('columnheader', { name: 'Workflow' }),
    ).not.toBeInTheDocument();
  });

  it('shows who made each change, and its note', () => {
    renderView();
    const publish = screen.getAllByRole('row')[2];
    expect(publish).toHaveTextContent('Erica Ortegas');
    expect(publish).toHaveTextContent('Ready for the directory');
    expect(within(publish).getByText(/2026/).tagName).toBe('TIME');
  });

  it('says so when there is no history', () => {
    renderView({ history: [] });
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(
      screen.getByText('This item has no history yet.'),
    ).toBeInTheDocument();
  });
});
