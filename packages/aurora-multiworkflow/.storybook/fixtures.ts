/**
 * The payloads the stories and the tests render from, as the backend serves
 * them: a Profile in the publication workflow and in the membership
 * workflow of the demo project.
 */
import type {
  HistoryEntry,
  WorkflowChainEntry,
} from '@plone-collective/multiworkflow';

const URL = 'http://localhost:8080/Plone/profiles/erica-ortegas';

export const PUBLICATION: WorkflowChainEntry = {
  workflow_id: 'simple_publication_workflow',
  title: 'Simple Publication Workflow',
  state_variable: 'review_state',
  state: { id: 'published', title: 'Published' },
  transitions: [
    { '@id': `${URL}/@workflow/retract`, title: 'Retract' },
    { '@id': `${URL}/@workflow/reject`, title: 'Send back' },
  ],
  history: [],
};

export const MEMBERSHIP: WorkflowChainEntry = {
  workflow_id: 'foundation_member_workflow',
  title: 'Membership',
  state_variable: 'membership_state',
  state: { id: 'active', title: 'Active' },
  transitions: [
    { '@id': `${URL}/@workflow/lapse`, title: 'Lapse' },
  ],
  history: [],
};

export const REVIEW: WorkflowChainEntry = {
  workflow_id: 'review_workflow',
  title: 'Review',
  state_variable: 'review_status',
  state: { id: 'approved', title: 'Approved' },
  transitions: [],
  history: [],
};

/** A chain with one additional workflow. */
export const CHAIN: WorkflowChainEntry[] = [PUBLICATION, MEMBERSHIP];

/** A chain with two, one of which offers the user no transition. */
export const CHAIN_WITH_TWO: WorkflowChainEntry[] = [
  PUBLICATION,
  MEMBERSHIP,
  REVIEW,
];

/** A chain of the primary workflow alone. */
export const PRIMARY_ONLY: WorkflowChainEntry[] = [PUBLICATION];

const actor = { fullname: 'Erica Ortegas', username: 'erica' };

/** A merged history, newest first, as `@history` serves it. */
export const HISTORY: HistoryEntry[] = [
  {
    type: 'workflow',
    workflow_id: 'foundation_member_workflow',
    action: 'activate',
    transition_title: 'Activate',
    state_title: 'Active',
    actor,
    time: '2026-12-10T10:30:00+00:00',
  },
  {
    type: 'workflow',
    workflow_id: 'simple_publication_workflow',
    action: 'publish',
    transition_title: 'Publish',
    state_title: 'Published',
    actor,
    time: '2026-12-10T10:00:00+00:00',
    comments: 'Ready for the directory',
  },
  {
    type: 'versioning',
    workflow_id: null,
    action: null,
    transition_title: 'Edited',
    actor,
    time: '2026-12-09T16:00:00+00:00',
    version: 1,
  },
  {
    type: 'workflow',
    workflow_id: 'foundation_member_workflow',
    action: null,
    transition_title: 'Create',
    state_title: 'Pending',
    actor,
    time: '2026-12-09T15:00:00+00:00',
  },
  {
    type: 'workflow',
    workflow_id: 'simple_publication_workflow',
    action: null,
    transition_title: 'Create',
    state_title: 'Private',
    actor,
    time: '2026-12-09T15:00:00+00:00',
  },
];

/** The history of content in the primary workflow alone. */
export const SINGLE_WORKFLOW_HISTORY: HistoryEntry[] = HISTORY.filter(
  (entry) => entry.workflow_id !== 'foundation_member_workflow',
);
