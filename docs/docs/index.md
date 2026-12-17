---
myst:
  html_meta:
    "description": "Assign additional workflows to content types through behaviors, with full support in plone.restapi, Volto, and Plone Aurora."
    "property=og:description": "Assign additional workflows to content types through behaviors, with full support in plone.restapi, Volto, and Plone Aurora."
    "property=og:title": "Multi-Workflow Support for Plone"
    "keywords": "Plone, collective.multiworkflow, workflow, chain, behavior, Volto, Plone Aurora"
---

# 🔀 Multi-Workflow Support for Plone

`collective.multiworkflow` lets a behavior add workflows to a content type's workflow chain, and carries those workflows through the catalog, the REST API, Volto, and Plone Aurora.

When a content type provides a participating behavior, this add-on **appends** one or more workflows to that type's chain.
The chain configured for the type is never replaced, `review_state` never changes meaning, and content that does not provide the behavior is left completely untouched.

```{image} /_static/tutorials/workflow-menu.png
:alt: The workflow control of the Volto toolbar for the profile Erica Ortegas, with the publication state Published and the membership state Active, each in its own selector.
```

```python
from collective.multiworkflow import api as mw_api

mw_api.get_states(member)
```

```python
{'simple_publication_workflow': 'published', 'membership_workflow': 'active'}
```

**Status:** alpha, tested with Plone 6.1 and 6.2, with Volto 19.8.3, and with Plone Aurora 1.0.0-alpha.38.
{doc}`reference/compatibility` has the full matrix and links to the changelogs.

```{warning}
This documentation was written with Claude Opus 5, following the [Plone documentation style skill](https://github.com/plone/plone-doc-style-skill), and reviewed by a human being.
```

## ✨ What it gives you

-   🧩 **Behavior-driven assignment.**
    Enable a behavior on a type and its workflows come along.
    No per-type chain editing, and no workflow on content that should not have it.
-   🛡️ **`review_state` untouched.**
    Each additional workflow drives a state variable of its own, so Plone's publication workflow keeps working exactly as before.
-   🐍 **Workflow-aware helpers.**
    Read and drive per-workflow state with `plone.api`-style functions whose defaults behave identically to the API you already use.
-   🔎 **One catalog index for the whole chain.**
    Additional states are queryable like any other index, and existing `review_state` collections keep working.
-   🔌 **REST API and a frontend.**
    `@workflow` gains a per-workflow breakdown, `@history` reports every workflow's transitions tagged with the workflow that recorded them, and the frontend renders each additional workflow, or nothing at all on content that has none.

(index-frontend-label)=

## 🧭 Choose your frontend

A Plone site runs one frontend.
`collective.multiworkflow` has an add-on for each of its frontends, Volto and Plone Aurora.
Install the backend add-on on every site, and the add-on of the frontend your site runs.

````{grid} 1 1 2 2
:gutter: 3

```{grid-item-card} 🌋 Volto
:link: how-to-guides/install
:link-type: doc
:img-top: /_static/tutorials/workflow-menu.png
:img-alt: The workflow control of the Volto toolbar, with one selector for the publication workflow and one for the membership workflow.

Install `@plone-collective/volto-multiworkflow`, for sites on Volto 19.
Each workflow of the chain gets a selector in the toolbar's workflow control.
```

```{grid-item-card} ✨ Plone Aurora
:link: how-to-guides/install-aurora
:link-type: doc
:img-top: /_static/tutorials/aurora-workflow-menu.png
:img-alt: The toolbar of Plone Aurora with the menu of the additional workflows open, showing the membership workflow in the state Active.

Install `@plone-collective/aurora-multiworkflow`, for sites on Plone Aurora.
The additional workflows get a menu of their own in the toolbar, beside the More menu.
```
````

Classic UI is not supported.
{ref}`reference-compatibility-classic-ui` describes what it shows of content with additional workflows.

(index-packages-label)=

## 📦 Packages

The project publishes four packages, released together with the same version.

| Package | What it is | License |
| --- | --- | --- |
| `collective.multiworkflow` | The backend add-on: the workflow chain, the helpers, the catalog index, and the REST API | GPL version 2 |
| `@plone-collective/volto-multiworkflow` | The add-on for sites with Volto | MIT |
| `@plone-collective/aurora-multiworkflow` | The add-on for sites with Plone Aurora | MIT |
| `@plone-collective/multiworkflow` | The frontend core that both add-ons build on: the types of the REST API payloads and the helpers that read them | MIT |

(index-docs-label)=

## 📚 Documentation

Not sure an additional workflow is the right tool for your problem?
{doc}`concepts/when-to-use` describes the problems it fits, and the signs of one it does not.

````{grid} 1 1 2 2
:gutter: 3

```{grid-item-card} 🎓 Tutorials
:link: tutorials/index
:link-type: doc

Give a content type a second workflow, and drive it end to end.

Start here if the package is new to you.
```

```{grid-item-card} 🛠️ How-to guides
:link: how-to-guides/index
:link-type: doc

Install the package, declare a contribution, search by an additional state.

Directions toward a result.
```

```{grid-item-card} 💡 Concepts
:link: concepts/index
:link-type: doc

Why chains, why behaviors, why `review_state` is left alone.

Understanding, away from the keyboard.
```

```{grid-item-card} 📖 Reference
:link: reference/index
:link-type: doc

The Python API, the ZCML directive, the catalog index, the REST API, Volto, Plone Aurora.

Technical description of the machinery.
```
````

## 🚫 What is not in scope

Placeful workflows, sub-workflows, and any arbitration between workflows managing the same permission.
{doc}`concepts/scope` explains why each exclusion is deliberate.

To work on this project, read {doc}`contributing/index`.

```{toctree}
:maxdepth: 2
:hidden: true

tutorials/index
how-to-guides/index
concepts/index
reference/index
```

```{toctree}
:caption: Appendices
:maxdepth: 1
:hidden: true

contributing/index
glossary
genindex
```
