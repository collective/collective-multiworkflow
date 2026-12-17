import {
  data,
  RouterContextProvider,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router';
import { ploneClientContext } from '@plone/react-router/context';
import type {
  WorkflowChainEntry,
  WorkflowInfo,
} from '@plone-collective/multiworkflow';

/** What the toolbar menu reads: the content's workflow chain. */
export interface MultiworkflowData {
  chain: WorkflowChainEntry[];
}

/** What the toolbar menu gets back from a transition. */
export interface TransitionResult {
  ok: boolean;
  error?: string;
}

/** A transition id, as the last segment of its `@id` in the chain. */
const TRANSITION_ID = /^[\w.-]+$/;

/**
 * The content's path for the Plone client: empty for the site root, whose
 * `@workflow` is at the root of the API, `/<path>` otherwise.
 */
export function contentPath(splat: string | undefined): string {
  const path = (splat ?? '').replace(/^\/+|\/+$/g, '');
  return path ? `/${path}` : '';
}

/** The status of a failed request to the backend, or 502 without one. */
function statusOf(error: unknown): number {
  const status = Number((error as { status?: unknown } | null)?.status);
  return status >= 400 && status < 600 ? status : 502;
}

/** The message of the backend's error, when it gives one. */
function messageOf(error: unknown): string | undefined {
  const body = (error as { data?: { error?: { message?: unknown } } } | null)
    ?.data;
  const message = body?.error?.message;
  return typeof message === 'string' ? message : undefined;
}

/**
 * `GET /@multiworkflow/<content path>`: the content's workflow chain, from
 * its `@workflow`. An empty chain for content without additional workflows,
 * and with the status of the failure when the backend refuses, such as for
 * an anonymous visitor.
 */
export async function loader({
  params,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const cli = context.get(ploneClientContext);
  try {
    const { data: workflow } = await cli.getWorkflow({
      path: contentPath(params['*']),
    });
    return { chain: (workflow as unknown as WorkflowInfo).chain ?? [] };
  } catch (error) {
    return data<MultiworkflowData>({ chain: [] }, { status: statusOf(error) });
  }
}

/**
 * `POST /@multiworkflow/<content path>` with a `transition`: runs that
 * transition on the content, in whichever workflow of its chain offers it.
 * The backend checks that the user may run it.
 */
export async function action({
  request,
  params,
  context,
}: ActionFunctionArgs<RouterContextProvider>) {
  if (request.method !== 'POST') {
    return data<TransitionResult>(
      { ok: false, error: 'Method not allowed' },
      { status: 405 },
    );
  }
  const form = await request.formData();
  const transition = String(form.get('transition') ?? '');
  if (!TRANSITION_ID.test(transition)) {
    return data<TransitionResult>(
      { ok: false, error: 'Invalid transition' },
      { status: 400 },
    );
  }
  const cli = context.get(ploneClientContext);
  try {
    await cli.createWorkflow({
      path: contentPath(params['*']),
      transition,
    });
    return { ok: true };
  } catch (error) {
    return data<TransitionResult>(
      { ok: false, error: messageOf(error) },
      { status: statusOf(error) },
    );
  }
}
