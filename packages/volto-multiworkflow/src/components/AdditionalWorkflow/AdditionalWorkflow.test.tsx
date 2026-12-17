import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import AdditionalWorkflow from './AdditionalWorkflow';
import { recordingStore } from '../../stories/recordingStore';
import {
  membership,
  multiWorkflowChain,
  publication,
} from '../../stories/fixtures';
import {
  GET_MULTIWORKFLOW,
  TRANSITION_MULTIWORKFLOW,
} from '../../actions/multiworkflow';

function renderMenu(chain = multiWorkflowChain) {
  const store = recordingStore({
    multiworkflow: { loading: false, loaded: true, error: null, chain },
  });
  render(store.wrap(<AdditionalWorkflow url="/doc" />));
  return store;
}

describe('AdditionalWorkflow', () => {
  it('asks for the chain of the content on mount', () => {
    const store = renderMenu();
    expect(store.actions[0]).toMatchObject({
      type: GET_MULTIWORKFLOW,
      request: { op: 'get', path: '/doc/@workflow' },
    });
  });

  it('renders the additional workflows of the chain in the store', () => {
    renderMenu();
    expect(screen.getByText(membership.title)).toBeTruthy();
    expect(screen.queryByText(publication.title)).toBeNull();
  });

  it('renders nothing for content in one workflow', () => {
    renderMenu([publication]);
    expect(screen.queryByText(membership.title)).toBeNull();
  });

  it('runs the transition the user picks, then reads the chain again', async () => {
    const store = renderMenu();
    fireEvent.click(
      screen.getByRole('button', { name: membership.transitions[0].title }),
    );
    expect(store.actions.map((action) => action.type)).toContain(
      TRANSITION_MULTIWORKFLOW,
    );
    await waitFor(() =>
      expect(
        store.actions.filter((action) => action.type === GET_MULTIWORKFLOW),
      ).toHaveLength(2),
    );
  });
});
