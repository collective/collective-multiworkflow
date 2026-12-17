import { useEffect } from 'react';
import { useFetcher } from 'react-router';
import { Plug } from '@plone/layout/components/Pluggable';
import { shouldShowToolbar } from '@plone/layout/helpers';
import type { SlotComponentProps } from '@plone/layout/slots/SlotRenderer';
import { hasAdditionalWorkflows } from '@plone-collective/multiworkflow';
import { MULTIWORKFLOW_ROUTE } from '../../config/routes';
import type {
  MultiworkflowData,
  TransitionResult,
} from '../../routes/multiworkflow';
import { WorkflowMenu } from '../WorkflowMenu/WorkflowMenu';

/**
 * The resource route of a page's content, or `undefined` for a page that
 * shows no content of its own, such as `/@@search`, or that the toolbar
 * doesn't show for.
 */
export function multiworkflowURL(
  content: SlotComponentProps['content'] | undefined,
  pathname: string,
): string | undefined {
  if (!content || !shouldShowToolbar(content)) return undefined;
  if ((content['@type'] as string) === 'Plone Site') return undefined;
  if (pathname.includes('/@')) return undefined;
  const path = pathname.replace(/\/+$/, '');
  return `${MULTIWORKFLOW_ROUTE}${path}`;
}

/**
 * Plugs the menu of the additional workflows in the toolbar, after the More
 * menu, for the content of the page. It reads the chain from
 * `/@multiworkflow/<path>`, and runs a transition through the same route.
 * React Router reloads the chain after the transition, as it does every
 * fetcher's data after an action.
 *
 * It renders nothing in the header slot that it's registered in.
 */
export function MultiworkflowToolbar({
  content,
  location,
}: SlotComponentProps) {
  const url = multiworkflowURL(content, location.pathname);
  const reader = useFetcher<MultiworkflowData>();
  const transition = useFetcher<TransitionResult>();
  const { load } = reader;

  useEffect(() => {
    if (url) load(url);
  }, [url, load]);

  const chain = reader.data?.chain;
  if (!url || !hasAdditionalWorkflows(chain)) return null;

  return (
    <Plug
      pluggable="toolbar-top"
      id="button-multiworkflow"
      dependencies={[chain, transition.state, url]}
    >
      <WorkflowMenu
        chain={chain}
        disabled={transition.state !== 'idle'}
        onTransition={(id) =>
          transition.submit({ transition: id }, { method: 'post', action: url })
        }
      />
    </Plug>
  );
}

export default MultiworkflowToolbar;
