import { parseWorkflowState } from '@plone-collective/multiworkflow';
import type {
  WorkflowChainEntry,
  WorkflowStateValue,
} from '@plone-collective/multiworkflow';
import '../../styles/multiworkflow.css';

interface CommonProps {
  /** Extra class names, after the component's own. */
  className?: string;
}

/** Renders from a chain entry of the `@workflow` payload. */
export interface EntryStateBadgeProps extends CommonProps {
  /** The chain entry to render. */
  entry: WorkflowChainEntry;
  value?: never;
  label?: never;
}

/** Renders from one `workflow_states` value. */
export interface ValueStateBadgeProps extends CommonProps {
  /** A `<workflow-id>|<state-id>` value, as content and summaries carry it. */
  value: WorkflowStateValue;
  /** The translated text to show; the state id when left out. */
  label?: string;
  entry?: never;
}

export type StateBadgeProps = EntryStateBadgeProps | ValueStateBadgeProps;

/**
 * A small label with one workflow's current state, for listings and views,
 * where several items' additional states show at a glance. It renders from
 * either of the two shapes the backend serves:
 *
 * - a chain `entry` of the `@workflow` payload, whose titles come
 *   translated, the workflow's `title` being the label declared for it;
 * - a `workflow_states` `value`, which content and catalog summaries carry
 *   with no further request, but which holds ids only. Pass the translated
 *   `label`, such as the value's title in the workflow states vocabulary;
 *   without one, it shows the state id.
 *
 * Both ways, it needs no translations of its own. `data-workflow` and
 * `data-state` hold the ids, for styles and tests.
 */
export function StateBadge(props: StateBadgeProps) {
  const className = ['multiworkflow-state-badge', props.className]
    .filter(Boolean)
    .join(' ');

  if (props.entry !== undefined) {
    const { entry } = props;
    return (
      <span
        className={className}
        data-workflow={entry.workflow_id}
        data-state={entry.state.id}
        title={entry.title}
      >
        {entry.state.title}
      </span>
    );
  }

  const state = parseWorkflowState(props.value);
  if (state === undefined) {
    // The backend never serves such a value: no badge beats one that names
    // no workflow.
    return null;
  }
  return (
    <span
      className={className}
      data-workflow={state.workflow_id}
      data-state={state.state_id}
    >
      {props.label ?? state.state_id}
    </span>
  );
}

export default StateBadge;
