import { Container, Link } from '@plone/quanta';
import { useTranslation } from 'react-i18next';
import {
  formatStateChange,
  getWorkflowTitles,
  spansMultipleWorkflows,
  threadPreviousStates,
} from '@plone-collective/multiworkflow';
import type {
  HistoryEntry,
  WorkflowChainEntry,
} from '@plone-collective/multiworkflow';
import '../../styles/multiworkflow.css';

export interface HistoryViewProps {
  /** The title of the content. */
  title: string;
  /** The path of the content, for the link back to it. */
  path: string;
  /** The `@history` payload, newest first. */
  history: HistoryEntry[];
  /** The `chain` key of the `@workflow` payload, for the workflows' titles. */
  chain?: WorkflowChainEntry[];
}

/** Who made the change: the full name, or the user id without one. */
function actorOf(entry: HistoryEntry): string {
  const actor = entry.actor as
    { fullname?: string; username?: string; id?: string } | undefined;
  return actor?.fullname || actor?.username || actor?.id || '';
}

/**
 * The history of a content item, as `/@@history/<path>` shows it: a table of
 * its changes, newest first, each with the change of state it made.
 *
 * `@history` merges the entries of every workflow of the content's chain.
 * Each workflow is threaded through its own states, so an entry never reads
 * as coming from the state of another workflow. When the history spans more
 * than one workflow, a column names the workflow of each entry: on a site
 * without additional workflows, the table has no such column.
 */
export function HistoryView({ title, path, history, chain }: HistoryViewProps) {
  const { t, i18n } = useTranslation();
  const entries = threadPreviousStates(history);
  const showWorkflow = spansMultipleWorkflows(entries);
  const workflowTitles = getWorkflowTitles(chain);

  return (
    <Container width="default">
      <h1>
        {t('multiworkflow.history.title', {
          defaultValue: 'History of {{title}}',
          title,
        })}
      </h1>
      <Link href={path}>
        {t('multiworkflow.history.back', { defaultValue: 'Back to content' })}
      </Link>
      {entries.length === 0 ? (
        <p className="multiworkflow-history-empty">
          {t('multiworkflow.history.empty', {
            defaultValue: 'This item has no history yet.',
          })}
        </p>
      ) : (
        <table className="multiworkflow-history">
          <thead>
            <tr>
              <th scope="col">
                {t('multiworkflow.history.what', { defaultValue: 'What' })}
              </th>
              {showWorkflow && (
                <th scope="col">
                  {t('multiworkflow.history.workflow', {
                    defaultValue: 'Workflow',
                  })}
                </th>
              )}
              <th scope="col">
                {t('multiworkflow.history.who', { defaultValue: 'Who' })}
              </th>
              <th scope="col">
                {t('multiworkflow.history.when', { defaultValue: 'When' })}
              </th>
              <th scope="col">
                {t('multiworkflow.history.comments', {
                  defaultValue: 'Change note',
                })}
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, index) => {
              const change =
                entry.type === 'workflow' ? formatStateChange(entry) : '';
              return (
                <tr
                  key={`${entry.workflow_id ?? 'versioning'}-${entry.time}-${index}`}
                  data-type={entry.type}
                >
                  <td>
                    {entry.transition_title || entry.action}
                    {change && (
                      <span className="multiworkflow-history-state">
                        {` (${change})`}
                      </span>
                    )}
                  </td>
                  {showWorkflow && (
                    <td data-workflow={entry.workflow_id ?? ''}>
                      {entry.workflow_id
                        ? (workflowTitles[entry.workflow_id] ??
                          entry.workflow_id)
                        : ''}
                    </td>
                  )}
                  <td>{actorOf(entry)}</td>
                  <td>
                    <time dateTime={entry.time}>
                      {new Date(entry.time).toLocaleString(i18n.language)}
                    </time>
                  </td>
                  <td>{entry.comments}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Container>
  );
}

export default HistoryView;
