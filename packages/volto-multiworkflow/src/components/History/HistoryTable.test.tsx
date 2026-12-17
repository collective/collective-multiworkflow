import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import HistoryTable from './HistoryTable';
import { recordingStore } from '../../stories/recordingStore';
import {
  mergedHistory,
  singleWorkflowHistory,
  workflowTitles,
} from '../../stories/fixtures';
import type { HistoryEntry } from '../../types';

function renderTable(entries: HistoryEntry[], showWorkflow: boolean) {
  const store = recordingStore({});
  render(
    store.wrap(
      <HistoryTable
        entries={entries}
        baseUrl="/doc"
        showWorkflow={showWorkflow}
        workflowTitles={workflowTitles}
        onRevert={vi.fn()}
      />,
    ),
  );
}

describe('HistoryTable', () => {
  it('names the workflow of each entry when asked to', () => {
    renderTable(mergedHistory, true);
    expect(screen.getByRole('columnheader', { name: 'Workflow' })).toBeTruthy();
    const [first] = screen.getAllByRole('row').slice(1);
    expect(
      within(first).getByText(workflowTitles[mergedHistory[0].workflow_id!]),
    ).toBeTruthy();
  });

  it('has no Workflow column otherwise', () => {
    renderTable(singleWorkflowHistory, false);
    expect(screen.queryByRole('columnheader', { name: 'Workflow' })).toBeNull();
  });

  it('shows the change of state each entry made', () => {
    renderTable(mergedHistory, true);
    expect(screen.getAllByRole('row')[1].textContent).toContain(
      '(Pending → Active)',
    );
  });

  it("shows a workflow's first entry as its state alone", () => {
    // The regression: an entry with an action but no previous state read
    // `undefined → Pending`.
    renderTable(
      [
        {
          type: 'workflow',
          workflow_id: 'foundation_member_workflow',
          action: 'create',
          transition_title: 'Create',
          state_title: 'Pending',
          actor: { fullname: 'Ada Lovelace' },
          time: '2026-08-13T10:00:00+00:00',
        },
      ],
      false,
    );
    expect(screen.getAllByRole('row')[1].textContent).toContain(
      'Create (Pending)',
    );
    expect(screen.queryByText(/undefined/)).toBeNull();
  });
});
