/**
 * The frontend core of `collective.multiworkflow`: the types of the payloads
 * the backend serves, and the helpers that read them. It has no dependency on
 * a frontend: the Volto add-on and the Aurora add-on both build on it.
 */

export * from './chain';
export * from './history';
export * from './states';
export type {
  HistoryEntry,
  ParsedWorkflowState,
  WithWorkflowStates,
  WorkflowChainEntry,
  WorkflowInfo,
  WorkflowState,
  WorkflowStateValue,
  WorkflowTransition,
} from './types';
