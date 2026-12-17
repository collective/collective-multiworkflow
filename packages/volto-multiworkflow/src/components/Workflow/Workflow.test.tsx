import '../../stories/voltoSettings';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import Workflow from './Workflow';
import { recordingStore } from '../../stories/recordingStore';
import {
  membership,
  multiWorkflowChain,
  publication,
  review,
} from '../../stories/fixtures';
import { GET_MULTIWORKFLOW } from '../../actions/multiworkflow';

// react-select reaches the workflow control through `injectLazyLibs`, which
// loads it through the store in Volto. Volto's own tests mock it, and load
// the libraries up front: so do these.
vi.mock('@plone/volto/helpers/Loadable/Loadable');
beforeAll(async () => {
  const { __setLoadables } = (await import(
    '@plone/volto/helpers/Loadable/Loadable'
  )) as unknown as { __setLoadables: () => Promise<void> };
  await __setLoadables();
});

function renderControl(chain = multiWorkflowChain) {
  const store = recordingStore({
    workflow: {
      history: [],
      transitions: publication.transitions,
      transition: { loaded: true },
      currentState: publication.state,
    },
    content: { data: { review_state: publication.state.id } },
    multiworkflow: { loading: false, loaded: true, error: null, chain },
  });
  const Control = Workflow as never as (props: {
    pathname: string;
  }) => JSX.Element;
  render(store.wrap(<Control pathname="/doc" />));
  return store;
}

describe('Workflow', () => {
  it('renders a selector per workflow of the chain', async () => {
    renderControl();
    // react-select loads lazily, as in Volto.
    expect(await screen.findByText(membership.title)).toBeTruthy();
    expect(screen.getByText('State')).toBeTruthy();
    expect(screen.getByText(review.title)).toBeTruthy();
    expect(screen.getByText(membership.state.title)).toBeTruthy();
    expect(screen.getByText(publication.state.title)).toBeTruthy();
  });

  it('renders the publication selector alone for a single workflow', async () => {
    renderControl([publication]);
    expect(await screen.findByText('State')).toBeTruthy();
    expect(screen.queryByText(membership.title)).toBeNull();
  });

  it('names each selector after its workflow', async () => {
    renderControl();
    // The label of each field names the selector's input, so assistive
    // technology announces which workflow it changes.
    expect(await screen.findByLabelText(membership.title)).toBeTruthy();
    expect(screen.getByLabelText('State')).toBeTruthy();
    expect(screen.getByLabelText(review.title)).toBeTruthy();
  });

  it('asks for the chain of the content on mount', async () => {
    const store = renderControl();
    await waitFor(() =>
      expect(store.actions.map((action) => action.type)).toContain(
        GET_MULTIWORKFLOW,
      ),
    );
  });
});
