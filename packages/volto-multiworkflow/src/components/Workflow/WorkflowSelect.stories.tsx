/**
 * `WorkflowSelect` is one labelled state selector of the workflow control.
 *
 * react-select reaches it through `injectLazyLibs`, as it does in Volto: the
 * stories wrap it the same way, so they show the selector with its option,
 * value and indicator decorators (`Option`, `SingleValue`,
 * `DropdownIndicator`).
 */

import { useIntl } from 'react-intl';
import type { ComponentType } from 'react';
import { injectLazyLibs } from '@plone/volto/helpers/Loadable/Loadable';
import { getCurrentStateMapping } from '@plone/volto/helpers/Workflows/Workflows';

import WorkflowSelect from './WorkflowSelect';
import type { WorkflowSelectProps } from './WorkflowSelect';
import type { SelectRenderProps, WorkflowOption } from './types';
import { membership, publication, review } from '../../stories/fixtures';
import { withStore } from '../../stories/withStore';
import type { Story, StoryMeta } from '../../stories/csf';

type Args = Omit<WorkflowSelectProps, 'Select' | 'Placeholder'>;

/** `WorkflowSelect` with react-select, as the container passes it. */
const WorkflowSelectWithReactSelect = injectLazyLibs('reactSelect')(
  (injected: Args & { reactSelect: SelectRenderProps['reactSelect'] }) => {
    const { reactSelect } = injected;
    const intl = useIntl();
    const props: WorkflowSelectProps = {
      ...(injected as unknown as WorkflowSelectProps),
      intl,
      Select: reactSelect.default,
      Placeholder: reactSelect.components.Placeholder,
    };
    return <WorkflowSelect {...props} />;
  },
) as ComponentType<Args>;

const stateOf = (entry: typeof publication) =>
  getCurrentStateMapping(entry.state) as WorkflowOption;

const meta: StoryMeta<Args> = {
  title: 'Multiworkflow/Workflow/WorkflowSelect',
  component: WorkflowSelectWithReactSelect,
  args: {
    id: 'state-select',
    title: 'State',
    transitions: publication.transitions,
    value: stateOf(publication),
    onChange: () => {},
  },
  // `injectLazyLibs` loads react-select through the store.
  decorators: [withStore()],
  parameters: {
    docs: {
      description: {
        component:
          'One labelled state selector. The publication workflow and every ' +
          'additional one render through it, differing only in their props.',
      },
    },
  },
};

export default meta;

/** The publication workflow's selector, as core Volto shows it. */
export const PublicationWorkflow: Story<Args> = {};

/** An additional workflow's selector, labelled with the workflow's title. */
export const AdditionalWorkflow: Story<Args> = {
  args: {
    id: `state-select-${membership.workflow_id}`,
    title: membership.title,
    transitions: membership.transitions,
    value: stateOf(membership),
  },
};

/** A workflow the user may run no transition of: disabled. */
export const WithoutTransitions: Story<Args> = {
  args: {
    id: `state-select-${review.workflow_id}`,
    title: review.title,
    transitions: review.transitions,
    value: stateOf(review),
    isDisabled: true,
  },
  parameters: {
    // WCAG exempts inactive controls from contrast, but react-select does not
    // mark its value text disabled, so axe cannot tell.
    a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } },
  },
};
