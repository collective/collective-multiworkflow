import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { CHAIN, HISTORY, PRIMARY_ONLY } from '../.storybook/fixtures';
import History from './history';

// The route's loader checks the auth cookie: its own tests cover it.
vi.mock('@plone/react-router', () => ({ requireAuthCookie: vi.fn() }));

function renderRoute(chain = CHAIN) {
  const Stub = createRoutesStub([
    {
      path: '/@@history/*',
      Component: History,
      loader: () => ({
        title: 'Erica Ortegas',
        path: '/profiles/erica-ortegas',
        history: HISTORY,
        chain,
      }),
    },
  ]);
  render(<Stub initialEntries={['/@@history/profiles/erica-ortegas']} />);
}

describe('the history route', () => {
  it("renders the content's history in the page's main landmark", async () => {
    renderRoute();
    const main = await screen.findByRole('main');
    expect(main).toContainElement(
      screen.getByRole('heading', { name: 'History of Erica Ortegas' }),
    );
    expect(
      screen.getByRole('link', { name: 'Back to content' }),
    ).toHaveAttribute('href', '/profiles/erica-ortegas');
  });

  it('names the workflows by the titles of the chain', async () => {
    renderRoute();
    expect((await screen.findAllByText('Membership')).length).toBeGreaterThan(
      0,
    );
  });

  it('names them by id without the chain', async () => {
    renderRoute(PRIMARY_ONLY);
    expect(
      (await screen.findAllByText('foundation_member_workflow')).length,
    ).toBeGreaterThan(0);
  });
});
