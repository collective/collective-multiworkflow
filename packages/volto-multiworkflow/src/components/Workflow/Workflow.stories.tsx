/**
 * `Workflow` is the workflow control of Volto's toolbar, with one selector per
 * workflow of the chain.
 *
 * The stories supply a static store with core's workflow payload and the
 * add-on's chain; the control's requests on mount go nowhere.
 */

import Workflow from './Workflow';
import { multiWorkflowChain, publication } from '../../stories/fixtures';
import { withStore } from '../../stories/withStore';
import type { StoryState } from '../../stories/withStore';
import type { Story, StoryMeta } from '../../stories/csf';

interface Args {
  pathname: string;
}

/** The store of a content item in the given chain. */
function stateWith(chain: typeof multiWorkflowChain): StoryState {
  return {
    workflow: {
      history: [],
      transitions: publication.transitions,
      transition: { loaded: true },
      currentState: publication.state,
    },
    content: { data: { review_state: publication.state.id } },
    multiworkflow: { loading: false, loaded: true, error: null, chain },
  };
}

const meta: StoryMeta<Args> = {
  title: 'Multiworkflow/Workflow/Workflow',
  component: Workflow as never,
  args: { pathname: '/doc' },
  parameters: {
    docs: {
      description: {
        component:
          "The toolbar's workflow control: the publication workflow's " +
          'selector, then one per additional workflow, in chain order.',
      },
    },
  },
};

export default meta;

/** Content in two additional workflows: three selectors. */
export const WithAdditionalWorkflows: Story<Args> = {
  decorators: [withStore(stateWith(multiWorkflowChain))],
  parameters: {
    // The review workflow offers no transition, so its selector is disabled:
    // WCAG exempts inactive controls from contrast, but react-select does not
    // mark its value text disabled, so axe cannot tell.
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
  },
};

/** Content in its publication workflow alone: the control as upstream. */
export const PublicationOnly: Story<Args> = {
  decorators: [withStore(stateWith([publication]))],
};
