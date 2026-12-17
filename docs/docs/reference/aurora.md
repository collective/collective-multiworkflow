---
myst:
  html_meta:
    "description": "The routes, slot, and components the aurora-multiworkflow add-on registers and exports."
    "property=og:description": "The routes, slot, and components the aurora-multiworkflow add-on registers and exports."
    "property=og:title": "Plone Aurora add-on"
    "keywords": "Plone, collective.multiworkflow, Plone Aurora, React, components, routes"
---

(reference-aurora)=

# Plone Aurora add-on

The Plone Aurora package is `@plone-collective/aurora-multiworkflow`.
It shows the additional workflows of the current content item, and nothing at all on content that has none.
It builds on `@plone-collective/multiworkflow`, the frontend core it shares with the Volto add-on.

Every payload shape named here is described in {doc}`rest-api`.

## Registrations

The add-on's `index.ts` registers the following.

`/@multiworkflow/<content path>`
:   A resource route.
    `GET` answers `{"chain": [...]}`, the `chain` of the content's `@workflow`, empty for content without one.
    `POST` with a `transition` form field runs that transition on the content, and answers `{"ok": true}`, or the status and the message of the backend's refusal.
    It uses the Plone client of the request, with the user's credentials.

`/@@history/<content path>`
:   The CMS UI's history route keeps its path and its id, `@plone/cmsui/routes/history`.
    The add-on replaces its file with one that renders `HistoryView`.

`MultiworkflowToolbar`, in the `header` slot
:   Renders nothing in the header.
    For content the user can edit, it reads the chain from `/@multiworkflow`, and plugs `WorkflowMenu` in the `toolbar-top` pluggable when the content has additional workflows.

## Components

`WorkflowMenu`
:   The toolbar menu of the additional workflows: each workflow's title and state, and a submenu with the transitions the user may run.
    It takes `chain`, `onTransition`, called with a transition's id, and `disabled`.
    It takes the styles of Plone Aurora's More menu.

`HistoryView`
:   The history table: newest first, each workflow threaded through its own states, with a column naming the workflow of each entry when the history spans more than one.
    It takes `title`, `path`, `history`, and `chain`.

`StateBadge`
:   A label with one workflow's state, for listings and views.
    It renders from a chain `entry`, or from a `workflow_states` `value` with an optional translated `label`.

## Translations

The add-on's messages are in `locales/<language>/common.json`, under the `multiworkflow` key, in English, German, Spanish, and Brazilian Portuguese.

## Frontend core

`@plone-collective/multiworkflow` holds what doesn't depend on a frontend: the TypeScript types of the `@workflow` and `@history` payloads, and the helpers that read them, such as `getAdditionalWorkflows`, `threadPreviousStates`, `formatStateChange`, and `parseWorkflowState`.
The Volto add-on re-exports them, so code that imports them from it keeps working.
