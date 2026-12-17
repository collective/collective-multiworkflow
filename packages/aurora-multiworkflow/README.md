# Multi-Workflow Support for Plone Aurora

`@plone-collective/aurora-multiworkflow` shows the additional workflows of [`collective.multiworkflow`](../collective-multiworkflow) in [Plone Aurora](https://github.com/plone/aurora).

![The menu of the additional workflows in the toolbar of Plone Aurora](https://raw.githubusercontent.com/collective/collective-multiworkflow/main/docs/docs/_static/tutorials/aurora-workflow-menu.png)

## Features

- A toolbar menu of the additional workflows of a content item, after the More menu, which keeps the primary workflow: each workflow's state, and the transitions the user may run.
  Content without additional workflows has no such menu.
- The history at `/@@history/<path>`, in place of the CMS UI's: each workflow threaded through its own states, and a column that names the workflow of each entry when the history spans more than one.
- `StateBadge`, a label with one workflow's state, for the listings and views of a project.
- Translations in English, German, Spanish, and Brazilian Portuguese.

It builds on [`@plone-collective/multiworkflow`](../multiworkflow), the frontend core it shares with the Volto add-on.

## Requirements

- Plone Aurora with `@plone/cmsui` (React 19).
- `collective.multiworkflow` installed on the Plone site.

## Install

Add the package to the dependencies of your Plone Aurora app, then list it in the app's `registry.config.ts`, **after** `@plone/cmsui`, since it replaces the CMS UI's history route:

```ts
import { addons } from '@plone/aurora/registry.config';

addons.push('@plone-collective/aurora-multiworkflow');

export { addons };
```

Restart the app.

## What it registers

| Registration | Does |
| --- | --- |
| `GET /@multiworkflow/<content path>` | Answers `{"chain": [...]}`, the `chain` of the content's `@workflow`. |
| `POST /@multiworkflow/<content path>` | Runs the transition of the `transition` form field on the content. |
| `/@@history/<content path>` | The CMS UI's history route, with this add-on's file. |
| `MultiworkflowToolbar` in the `header` slot | Plugs the menu in the `toolbar-top` pluggable of the toolbar. |

The routes use the Plone client of the request, with the user's credentials.

## Development

The Plone Aurora app in [`aurora/`](../../aurora) develops and tests this add-on: see its README.

## License

MIT.
