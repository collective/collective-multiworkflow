---
myst:
  html_meta:
    "description": "Add the backend package and the Plone Aurora add-on to a Plone project, then install the profile."
    "property=og:description": "Add the backend package and the Plone Aurora add-on to a Plone project, then install the profile."
    "property=og:title": "How to install collective.multiworkflow with Plone Aurora"
    "keywords": "Plone, collective.multiworkflow, install, add-on, Plone Aurora"
---

(howto-install-aurora)=

# How to install `collective.multiworkflow` with Plone Aurora

This guide shows you how to add the package to a Plone 6.2 project whose frontend is Plone Aurora.
For a site on Volto, follow {doc}`install` instead.

## Prerequisites

- A Plone 6.2 project with a backend and a Plone Aurora app, with `@plone/cmsui`.
- Python 3.11 or later, and Node.js 24.

## 1. Add and install the backend package

The backend is the same for both frontends.
Follow steps 1 and 3 of {doc}`install`: add `collective.multiworkflow` to the dependencies of your policy package, and declare its profile as a dependency of your own.

## 2. Add the Plone Aurora add-on

Add the package to the dependencies of your Plone Aurora app.

```shell
pnpm add @plone-collective/aurora-multiworkflow
```

Then list it in the app's `registry.config.ts`, after `@plone/cmsui`.

```ts
import { addons } from '@plone/aurora/registry.config';

addons.push('@plone-collective/aurora-multiworkflow');

export { addons };
```

```{important}
The add-on replaces the CMS UI's history route, so `@plone/cmsui` must come before it.
Plone Aurora's own add-ons, which `@plone/aurora/registry.config` lists, include it.
```

Restart the app, so it loads the add-on.

## 3. Check the toolbar

Open a content item that has an additional workflow, logged in as a user who can edit it.
The toolbar shows a menu of the additional workflows below the More menu, which keeps the primary workflow.

```{image} /_static/tutorials/aurora-workflow-menu.png
:alt: The toolbar of Plone Aurora with the menu of the additional workflows open, showing the membership workflow in the state Active.
```

Pick a workflow's state to see the transitions you may run.

```{image} /_static/tutorials/aurora-workflow-transitions.png
:alt: The menu of the additional workflows with the transitions of the membership workflow open below its state, offering Lapse.
```

Content without additional workflows has no such menu: its toolbar doesn't change.

## 4. Check the history

Open {menuselection}`More --> History`.
When the history spans more than one workflow, a column names the workflow of each entry, and each entry names the state its own workflow came from.

```{image} /_static/tutorials/aurora-history.png
:alt: The history of Erica Ortegas in Plone Aurora, with a Workflow column naming Simple Publication Workflow or Membership for each transition.
```

## Next steps

- To see the mechanism working, install the worked example: {doc}`install-the-demo`.
- {doc}`/reference/aurora` lists what the add-on registers and exports.
