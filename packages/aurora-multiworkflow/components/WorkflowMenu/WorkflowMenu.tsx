import {
  Header,
  Menu,
  MenuItem,
  MenuSection,
  Popover,
  SubmenuTrigger,
  Text,
} from 'react-aria-components';
import { ChevrondownIcon, MandatoryIcon, StateIcon } from '@plone/icons';
import { useTranslation } from 'react-i18next';
import { ToolbarMenu } from '@plone/layout/components/Toolbar/ToolbarMenu';
import moreMenuStyles from '@plone/layout/components/Toolbar/MoreMenu/MoreMenu.css?inline';
import { getAdditionalWorkflows } from '@plone-collective/multiworkflow';
import type {
  WorkflowChainEntry,
  WorkflowTransition,
} from '@plone-collective/multiworkflow';

export interface WorkflowMenuProps {
  /** The `chain` key of the `@workflow` payload; may be absent. */
  chain?: WorkflowChainEntry[];
  /** Called with a transition's id when the user picks it. */
  onTransition: (transition: string) => void;
  /** Disables the transitions, such as while one runs. */
  disabled?: boolean;
}

/** The id of a transition: the last segment of its `@id`. */
export function transitionId(transition: WorkflowTransition): string {
  return transition['@id'].split('/').pop() ?? '';
}

/**
 * The toolbar menu of the additional workflows: for each, its title, its
 * current state, and a submenu with the transitions the user may run. Each
 * looks and behaves as the State entry of the toolbar's More menu, which
 * keeps the primary workflow, and takes its styles.
 *
 * Presentational: it takes the chain and a callback. Content without
 * additional workflows renders nothing, so the toolbar of a site without
 * them doesn't change.
 */
export function WorkflowMenu({
  chain,
  onTransition,
  disabled = false,
}: WorkflowMenuProps) {
  const { t } = useTranslation();
  const workflows = getAdditionalWorkflows(chain);
  if (workflows.length === 0) {
    return null;
  }
  const label = t('multiworkflow.menu.label', {
    defaultValue: 'Additional workflows',
  });

  return (
    <ToolbarMenu
      mobileSheet
      icon={<StateIcon />}
      triggerLabel={label}
      styles={moreMenuStyles}
      placement="right top"
    >
      <Menu
        className="toolbar-menu more-menu multiworkflow-menu"
        aria-label={label}
      >
        <MenuSection id="multiworkflow">
          <Header>{label}</Header>
          {workflows.map((entry) => (
            <SubmenuTrigger key={entry.workflow_id}>
              {/* The workflow's title and its state, as the More menu shows
                  the primary workflow's state: the visible text names the
                  item, such as "Membership Active". */}
              <MenuItem
                id={`state:${entry.workflow_id}`}
                textValue={`${entry.title} ${entry.state.title}`}
                isDisabled={disabled || entry.transitions.length === 0}
              >
                <span className="more-menu-label">{entry.title}</span>{' '}
                <MandatoryIcon className="more-menu-state-icon" />{' '}
                <span
                  className="more-menu-value"
                  data-workflow={entry.workflow_id}
                  data-state={entry.state.id}
                >
                  {entry.state.title}
                </span>
                <ChevrondownIcon />
              </MenuItem>
              <Popover
                className="react-aria-Popover more-menu-dropdown"
                placement="bottom end"
                isNonModal
              >
                <Menu
                  aria-label={t('multiworkflow.menu.transitions', {
                    defaultValue: 'Transitions of {{workflow}}',
                    workflow: entry.title,
                  })}
                  onAction={(key) => onTransition(String(key))}
                >
                  {entry.transitions.map((transition) => {
                    const id = transitionId(transition);
                    return (
                      <MenuItem key={id} id={id} textValue={transition.title}>
                        <Text slot="label">{transition.title}</Text>
                      </MenuItem>
                    );
                  })}
                </Menu>
              </Popover>
            </SubmenuTrigger>
          ))}
        </MenuSection>
      </Menu>
    </ToolbarMenu>
  );
}

export default WorkflowMenu;
