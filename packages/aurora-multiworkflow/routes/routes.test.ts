import { describe, expect, it, vi } from 'vitest';
import { RouterContextProvider } from 'react-router';
import {
  ploneClientContext,
  ploneContentContext,
} from '@plone/react-router/context';
import { CHAIN, HISTORY } from '../.storybook/fixtures';
import {
  action as transitionAction,
  contentPath,
  loader as chainLoader,
} from './multiworkflow';
import { loader as historyLoader } from './history';

// The history route requires the auth cookie, which the app checks.
vi.mock('@plone/react-router', () => ({
  requireAuthCookie: vi.fn().mockResolvedValue('token'),
}));

const CONTENT = {
  '@id': 'http://backend:8080/Plone/profiles/erica-ortegas',
  title: 'Erica Ortegas',
};

const contextWith = (client: Record<string, unknown>) => {
  const context = new RouterContextProvider();
  // Stand-ins with only what the routes use.
  context.set(ploneClientContext, client as never);
  context.set(ploneContentContext, CONTENT as never);
  return context;
};

const args = (
  request: Request,
  context: RouterContextProvider,
  splat?: string,
) =>
  ({
    request,
    context,
    params: splat === undefined ? {} : { '*': splat },
    pattern: '',
    url: new URL(request.url),
  }) as never;

/** The body and the status of what a route returns, `data()` or not. */
function unwrap(result: unknown): { body: unknown; status: number } {
  const wrapped = result as {
    type?: string;
    data?: unknown;
    init?: { status?: number };
  };
  if (wrapped?.type === 'DataWithResponseInit') {
    return { body: wrapped.data, status: wrapped.init?.status ?? 200 };
  }
  return { body: result, status: 200 };
}

const post = (body: Record<string, string>, method = 'POST') =>
  new Request('http://localhost/@multiworkflow/profiles/erica-ortegas', {
    method,
    body: method === 'GET' ? undefined : new URLSearchParams(body),
  });

describe('contentPath', () => {
  it('is empty for the site root', () => {
    expect(contentPath(undefined)).toBe('');
    expect(contentPath('')).toBe('');
    expect(contentPath('/')).toBe('');
  });

  it('starts with a slash otherwise', () => {
    expect(contentPath('profiles/erica-ortegas/')).toBe(
      '/profiles/erica-ortegas',
    );
  });
});

describe('GET /@multiworkflow', () => {
  it("answers the content's chain", async () => {
    const getWorkflow = vi
      .fn()
      .mockResolvedValue({ data: { chain: CHAIN, state: CHAIN[0].state } });
    const result = await chainLoader(
      args(
        new Request('http://localhost/@multiworkflow/profiles/erica-ortegas'),
        contextWith({ getWorkflow }),
        'profiles/erica-ortegas',
      ),
    );
    expect(getWorkflow).toHaveBeenCalledWith({
      path: '/profiles/erica-ortegas',
    });
    expect(unwrap(result)).toEqual({ body: { chain: CHAIN }, status: 200 });
  });

  it('answers an empty chain for content without one', async () => {
    const getWorkflow = vi.fn().mockResolvedValue({ data: {} });
    const result = await chainLoader(
      args(
        new Request('http://localhost/@multiworkflow/a'),
        contextWith({ getWorkflow }),
        'a',
      ),
    );
    expect(unwrap(result).body).toEqual({ chain: [] });
  });

  it('answers an empty chain with the status of the failure', async () => {
    const getWorkflow = vi.fn().mockRejectedValue({ status: 401 });
    const result = await chainLoader(
      args(
        new Request('http://localhost/@multiworkflow/a'),
        contextWith({ getWorkflow }),
        'a',
      ),
    );
    expect(unwrap(result)).toEqual({ body: { chain: [] }, status: 401 });
  });
});

describe('POST /@multiworkflow', () => {
  it('runs the transition on the content', async () => {
    const createWorkflow = vi.fn().mockResolvedValue({ data: {} });
    const result = await transitionAction(
      args(
        post({ transition: 'lapse' }),
        contextWith({ createWorkflow }),
        'profiles/erica-ortegas',
      ),
    );
    expect(createWorkflow).toHaveBeenCalledWith({
      path: '/profiles/erica-ortegas',
      transition: 'lapse',
    });
    expect(unwrap(result)).toEqual({ body: { ok: true }, status: 200 });
  });

  it('refuses a transition that is not an id', async () => {
    const createWorkflow = vi.fn();
    for (const transition of ['', '../@delete', 'a/b', 'a?b=1']) {
      const result = await transitionAction(
        args(post({ transition }), contextWith({ createWorkflow }), 'a'),
      );
      expect(unwrap(result).status).toBe(400);
    }
    expect(createWorkflow).not.toHaveBeenCalled();
  });

  it("passes on the backend's refusal", async () => {
    const createWorkflow = vi.fn().mockRejectedValue({
      status: 403,
      data: { error: { message: 'You are not allowed to do that' } },
    });
    const result = await transitionAction(
      args(post({ transition: 'lapse' }), contextWith({ createWorkflow }), 'a'),
    );
    expect(unwrap(result)).toEqual({
      body: { ok: false, error: 'You are not allowed to do that' },
      status: 403,
    });
  });

  it('refuses another method', async () => {
    const result = await transitionAction(
      args(post({}, 'PUT'), contextWith({}), 'a'),
    );
    expect(unwrap(result).status).toBe(405);
  });
});

describe('/@@history', () => {
  it('loads the history and the chain of the content', async () => {
    const getHistory = vi.fn().mockResolvedValue({ data: HISTORY });
    const getWorkflow = vi.fn().mockResolvedValue({ data: { chain: CHAIN } });
    const result = await historyLoader(
      args(
        new Request('http://localhost/@@history/profiles/erica-ortegas'),
        contextWith({ getHistory, getWorkflow }),
        'profiles/erica-ortegas',
      ),
    );
    expect(getHistory).toHaveBeenCalledWith({ path: 'profiles/erica-ortegas' });
    expect(getWorkflow).toHaveBeenCalledWith({ path: CONTENT['@id'] });
    expect(result).toEqual({
      title: 'Erica Ortegas',
      path: '/profiles/erica-ortegas',
      history: HISTORY,
      chain: CHAIN,
    });
  });

  it('shows the history without a chain the user can not read', async () => {
    const getHistory = vi.fn().mockResolvedValue({ data: HISTORY });
    const getWorkflow = vi.fn().mockRejectedValue({ status: 404 });
    const result = await historyLoader(
      args(
        new Request('http://localhost/@@history/a'),
        contextWith({ getHistory, getWorkflow }),
        'a',
      ),
    );
    expect(result.chain).toEqual([]);
    expect(result.history).toBe(HISTORY);
  });
});
