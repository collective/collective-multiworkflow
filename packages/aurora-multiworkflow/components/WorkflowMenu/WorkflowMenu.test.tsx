import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CHAIN, CHAIN_WITH_TWO, PRIMARY_ONLY } from '../../.storybook/fixtures';
import { transitionId, WorkflowMenu } from './WorkflowMenu';

async function openMenu() {
  const user = userEvent.setup();
  await user.click(
    screen.getByRole('button', { name: 'Additional workflows' }),
  );
  return user;
}

describe('WorkflowMenu', () => {
  it('renders nothing for content in its primary workflow alone', () => {
    const { container } = render(
      <WorkflowMenu chain={PRIMARY_ONLY} onTransition={vi.fn()} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing without a chain', () => {
    const { container } = render(<WorkflowMenu onTransition={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('lists each additional workflow with its state, not the primary one', async () => {
    render(<WorkflowMenu chain={CHAIN_WITH_TWO} onTransition={vi.fn()} />);
    await openMenu();
    expect(
      await screen.findByRole('menuitem', { name: 'Membership Active' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('menuitem', { name: 'Review Approved' }),
    ).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByText('Published')).not.toBeInTheDocument();
  });

  it('runs the transition the user picks, by its id', async () => {
    const onTransition = vi.fn();
    render(<WorkflowMenu chain={CHAIN} onTransition={onTransition} />);
    const user = await openMenu();
    await user.click(
      await screen.findByRole('menuitem', { name: 'Membership Active' }),
    );
    await user.click(await screen.findByRole('menuitem', { name: 'Lapse' }));
    expect(onTransition).toHaveBeenCalledWith('lapse');
  });

  it('disables the states while a transition runs', async () => {
    render(<WorkflowMenu chain={CHAIN} onTransition={vi.fn()} disabled />);
    await openMenu();
    expect(
      await screen.findByRole('menuitem', { name: 'Membership Active' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });
});

describe('transitionId', () => {
  it('is the last segment of the @id', () => {
    expect(
      transitionId({
        '@id': 'http://localhost:8080/Plone/a/@workflow/lapse',
        title: 'Lapse',
      }),
    ).toBe('lapse');
  });
});
