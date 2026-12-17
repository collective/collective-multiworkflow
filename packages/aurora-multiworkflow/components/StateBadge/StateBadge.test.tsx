import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MEMBERSHIP } from '../../.storybook/fixtures';
import { StateBadge } from './StateBadge';

describe('StateBadge', () => {
  it('renders the state of a chain entry, with the workflow as its title', () => {
    render(<StateBadge entry={MEMBERSHIP} />);
    const badge = screen.getByText('Active');
    expect(badge).toHaveClass('multiworkflow-state-badge');
    expect(badge).toHaveAttribute(
      'data-workflow',
      'foundation_member_workflow',
    );
    expect(badge).toHaveAttribute('data-state', 'active');
    expect(badge).toHaveAttribute('title', 'Membership');
  });

  it('renders a workflow_states value with its label', () => {
    render(
      <StateBadge
        value="foundation_member_workflow|lapsed"
        label="Membership: Lapsed"
        className="extra"
      />,
    );
    const badge = screen.getByText('Membership: Lapsed');
    expect(badge).toHaveClass('multiworkflow-state-badge', 'extra');
    expect(badge).toHaveAttribute('data-state', 'lapsed');
  });

  it('renders the state id of a value without a label', () => {
    render(<StateBadge value="review_workflow|approved" />);
    expect(screen.getByText('approved')).toBeInTheDocument();
  });

  it('renders nothing for a value without a separator', () => {
    const { container } = render(<StateBadge value="no-separator" />);
    expect(container).toBeEmptyDOMElement();
  });
});
