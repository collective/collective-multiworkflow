/**
 * The `@workflow` payload contract, as served by `collective.multiworkflow`.
 *
 * The interfaces live in `@plone-collective/multiworkflow`, the core this
 * add-on shares with the Aurora add-on. They are re-exported here, so the
 * add-on's modules, and the projects that import them from the add-on, keep
 * importing them from `types`.
 */

import type { WorkflowChainEntry } from '@plone-collective/multiworkflow';

export type {
  HistoryEntry,
  ParsedWorkflowState,
  WithWorkflowStates,
  WorkflowChainEntry,
  WorkflowInfo,
  WorkflowState,
  WorkflowStateValue,
  WorkflowTransition,
} from '@plone-collective/multiworkflow';

/** Shape this add-on contributes to the Redux store. */
export interface MultiWorkflowState {
  loading: boolean;
  loaded: boolean;
  error: unknown | null;
  chain: WorkflowChainEntry[];
}
