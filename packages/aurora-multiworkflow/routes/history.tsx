import {
  RouterContextProvider,
  useLoaderData,
  type LoaderFunctionArgs,
} from 'react-router';
import { requireAuthCookie } from '@plone/react-router';
import {
  ploneClientContext,
  ploneContentContext,
} from '@plone/react-router/context';
import type {
  HistoryEntry,
  WorkflowInfo,
} from '@plone-collective/multiworkflow';
import { HistoryView } from '../components/HistoryView/HistoryView';

/**
 * `/@@history/<content path>`, in place of the CMS UI's history: the
 * content's history, and its workflow chain, for the titles of the
 * workflows. Content without a workflow, or that the user can't see the
 * workflow of, shows its history without them.
 */
export async function loader({
  request,
  params,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  await requireAuthCookie(request);
  const content = context.get(ploneContentContext);
  const path = `/${params['*'] || ''}`;
  const cli = context.get(ploneClientContext);
  const [{ data: history }, workflow] = await Promise.all([
    cli.getHistory({ path: path.replace(/^\//, '') }),
    cli
      .getWorkflow({ path: content['@id'] })
      .then(({ data }) => data as unknown as WorkflowInfo)
      .catch(() => null),
  ]);
  return {
    title: content.title,
    path,
    history: history as unknown as HistoryEntry[],
    chain: workflow?.chain ?? [],
  };
}

export default function History() {
  const { title, path, history, chain } = useLoaderData<typeof loader>();
  return (
    <main>
      <HistoryView title={title} path={path} history={history} chain={chain} />
    </main>
  );
}
