import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub, useLocation } from 'react-router';
import {
  Pluggable,
  PluggablesProvider,
} from '@plone/layout/components/Pluggable';
import type { SlotComponentProps } from '@plone/layout/slots/SlotRenderer';
import { CHAIN, PRIMARY_ONLY } from '../../.storybook/fixtures';
import { MultiworkflowToolbar, multiworkflowURL } from './MultiworkflowToolbar';

type Content = NonNullable<SlotComponentProps['content']>;

const EDITABLE = {
  '@id': 'http://localhost:8080/Plone/profiles/erica-ortegas',
  '@type': 'Document',
  '@components': { actions: { object: [{ id: 'edit', title: 'Edit' }] } },
} as unknown as Content;

const READ_ONLY = {
  ...EDITABLE,
  '@components': { actions: { object: [] } },
} as unknown as Content;

const SITE = { ...EDITABLE, '@type': 'Plone Site' } as unknown as Content;

describe('multiworkflowURL', () => {
  it("is the resource route of the page's content", () => {
    expect(multiworkflowURL(EDITABLE, '/profiles/erica-ortegas')).toBe(
      '/@multiworkflow/profiles/erica-ortegas',
    );
    expect(multiworkflowURL(EDITABLE, '/profiles/erica-ortegas/')).toBe(
      '/@multiworkflow/profiles/erica-ortegas',
    );
  });

  it('is undefined where the toolbar has no content to act on', () => {
    expect(multiworkflowURL(READ_ONLY, '/a')).toBeUndefined();
    expect(multiworkflowURL(SITE, '/')).toBeUndefined();
    expect(multiworkflowURL(EDITABLE, '/@@search')).toBeUndefined();
    expect(multiworkflowURL(undefined, '/a')).toBeUndefined();
  });
});

/** The toolbar's pluggable, and the slot component, at the page's path. */
function Page({ content }: { content: Content }) {
  const location = useLocation();
  return (
    <PluggablesProvider>
      <nav aria-label="Toolbar">
        <Pluggable name="toolbar-top" />
      </nav>
      <MultiworkflowToolbar content={content} location={location} />
    </PluggablesProvider>
  );
}

function renderPage(
  content: Content,
  chain = CHAIN,
  action = vi.fn().mockResolvedValue({ ok: true }),
) {
  const loader = vi.fn().mockResolvedValue({ chain });
  const Stub = createRoutesStub([
    {
      path: '/profiles/erica-ortegas',
      Component: () => <Page content={content} />,
    },
    { path: '/@multiworkflow/*', loader, action },
  ]);
  render(<Stub initialEntries={['/profiles/erica-ortegas']} />);
  return { loader, action };
}

describe('MultiworkflowToolbar', () => {
  it('plugs the menu in the toolbar for content with additional workflows', async () => {
    const { loader } = renderPage(EDITABLE);
    expect(
      await screen.findByRole('button', { name: 'Additional workflows' }),
    ).toBeInTheDocument();
    expect(loader).toHaveBeenCalledTimes(1);
    expect(new URL(loader.mock.calls[0][0].request.url).pathname).toBe(
      '/@multiworkflow/profiles/erica-ortegas',
    );
  });

  it('plugs nothing for content in its primary workflow alone', async () => {
    const { loader } = renderPage(EDITABLE, PRIMARY_ONLY);
    await waitFor(() => expect(loader).toHaveBeenCalled());
    expect(
      screen.queryByRole('button', { name: 'Additional workflows' }),
    ).not.toBeInTheDocument();
  });

  it("doesn't ask for the chain of content the user can't edit", () => {
    const { loader } = renderPage(READ_ONLY);
    expect(loader).not.toHaveBeenCalled();
  });

  it('posts the transition the user picks, and reloads the chain', async () => {
    const action = vi.fn().mockResolvedValue({ ok: true });
    const { loader } = renderPage(EDITABLE, CHAIN, action);
    const user = userEvent.setup();
    await user.click(
      await screen.findByRole('button', { name: 'Additional workflows' }),
    );
    await user.click(
      await screen.findByRole('menuitem', { name: 'Membership Active' }),
    );
    await user.click(await screen.findByRole('menuitem', { name: 'Lapse' }));
    await waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const { request } = action.mock.calls[0][0];
    expect(request.method).toBe('POST');
    expect((await request.formData()).get('transition')).toBe('lapse');
    await waitFor(() => expect(loader).toHaveBeenCalledTimes(2));
  });
});
