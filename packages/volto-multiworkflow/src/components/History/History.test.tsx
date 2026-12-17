import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { History } from './History';
import { recordingStore } from '../../stories/recordingStore';
import {
  mergedHistory,
  multiWorkflowChain,
  singleWorkflowHistory,
} from '../../stories/fixtures';
import { GET_MULTIWORKFLOW } from '../../actions/multiworkflow';

// The view puts Volto's toolbar in a portal on the client: these tests render
// the history itself, as on the server.
vi.mock('@plone/volto/hooks/client/useClient', () => ({
  useClient: () => false,
}));

function renderView(
  entries = mergedHistory,
  objectActions = [{ id: 'history' }],
) {
  const store = recordingStore({
    actions: { actions: { object: objectActions } },
    userSession: { token: 'token' },
    history: { entries },
    content: { data: { title: 'Ada Lovelace' } },
    multiworkflow: {
      loading: false,
      loaded: true,
      error: null,
      chain: multiWorkflowChain,
    },
  });
  render(store.wrap(<History />, '/doc/historyview'));
  return store;
}

describe('History', () => {
  it('names the workflow of each entry of a merged history', () => {
    renderView();
    expect(screen.getByText(/History of/)).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'Workflow' })).toBeTruthy();
  });

  it('has no Workflow column for a single workflow', () => {
    renderView(singleWorkflowHistory);
    expect(screen.queryByRole('columnheader', { name: 'Workflow' })).toBeNull();
  });

  it('asks for the history and the chain of the content', () => {
    const store = renderView();
    const types = store.actions.map((action) => action.type);
    expect(types).toContain('GET_HISTORY');
    expect(types).toContain(GET_MULTIWORKFLOW);
  });

  it('shows no history to a user without the history action', () => {
    renderView(mergedHistory, []);
    expect(screen.queryByRole('table')).toBeNull();
  });
});
