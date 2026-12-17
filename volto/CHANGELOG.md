# Changelog

<!-- You should *NOT* be adding new change log entries to this file.
     You should create a file in the news directory instead.
     For helpful instructions, please see:
     https://6.docs.plone.org/contributing/index.html#contributing-change-log-label
-->

<!-- towncrier release notes start -->

## 1.0.0-beta.1 (2026-12-17)


### Bugfix

- Show the first entry of each workflow in the history as the state it starts in, instead of `undefined →` that state. @ericof [#18](https://github.com/collective/collective-multiworkflow/issues/18)
- Name each workflow's state selector after its field label, so screen readers announce which workflow it changes. @ericof [#18](https://github.com/collective/collective-multiworkflow/issues/18)


### Internal

- Moved the package to `packages/volto-multiworkflow`, in the repoplone 2.x layout, with its own ESLint configuration and type check, and replaced the Cypress acceptance tests of the Volto app with Playwright tests of the workflow control. @ericof [#15](https://github.com/collective/collective-multiworkflow/issues/15)
- Publish to npm from GitHub Actions with trusted publishing. @ericof [#16](https://github.com/collective/collective-multiworkflow/issues/16)
- Use the types and helpers of `@plone-collective/multiworkflow`, the core shared with the Aurora add-on. The add-on keeps exporting them. @ericof [#18](https://github.com/collective/collective-multiworkflow/issues/18)


### Tests

- Test against Volto 19.8.3. @ericof [#17](https://github.com/collective/collective-multiworkflow/issues/17)

## 1.0.0-alpha.2 (2026-09-13)


### Feature

- Added support for the `workflow_states` key the backend serializes on content and on catalog summaries. `StateBadge` now also renders from a `workflow_states` value with an optional translated `label`, so a listing shows every item's states without requesting `@workflow` for each. New exports: the `getWorkflowStates`, `getAdditionalWorkflowStates`, `parseWorkflowState` and `formatWorkflowState` helpers, the `WORKFLOW_STATE_SEPARATOR` and `WORKFLOW_STATES_VOCABULARY` constants, and the `WorkflowStateValue`, `ParsedWorkflowState` and `WithWorkflowStates` types. @ericof [#8](https://github.com/collective/collective-multiworkflow/issues/8)


### Bugfix

- Extracted the add-on's own user-facing strings into the i18n catalogs. `volto.pot` and the per-language catalogs held only their header, so every string the `Workflow` and `History` components define rendered untranslated whatever the site's language. @ericof [#2](https://github.com/collective/collective-multiworkflow/issues/2)


### Internal

- Documented that a chain entry's `title` carries the `label` declared for the workflow on the backend, or the workflow's own title when none is declared, and added a labelled workflow to the story fixtures, stories and tests. @ericof [#9](https://github.com/collective/collective-multiworkflow/issues/9)

## 1.0.0-alpha.1 (2026-08-14)


### Feature

- Added components for rendering additional workflows: a shadowed `Workflow` control that renders one selector per workflow in the chain, a shadowed `History` view that reads a merged history correctly, `AdditionalWorkflowMenu` showing each additional workflow's state and available transitions, and `StateBadge` rendering one state for listings. The `History` view derives each entry's previous state per `workflow_id` rather than from the entry preceding it in the list — the latter invents transitions between unrelated workflows once `@history` merges a chain into one stream — and names the workflow on every row when a history spans more than one. Everything is driven by the `chain` key of the `@workflow` response, so content without additional workflows renders exactly what Plone has always rendered. Typed interfaces for both payloads are exported. @ericof 


### Documentation

- Stated the supported Plone version as 6.2 in the readme, matching the backend package. @ericof
