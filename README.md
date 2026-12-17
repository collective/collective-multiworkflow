<div align="center">

<h1 align="center">Multi-Workflow Support for Plone</h1>

</div>

<div align="center">

[![Built with Cookieplone](https://img.shields.io/badge/built%20with-Cookieplone-0083be.svg?logo=cookiecutter)](https://github.com/plone/cookieplone-templates/)


[![PyPI](https://img.shields.io/pypi/v/collective.multiworkflow)](https://pypi.org/project/collective.multiworkflow/)
[![PyPI - Python Version](https://img.shields.io/pypi/pyversions/collective.multiworkflow)](https://pypi.org/project/collective.multiworkflow/)
[![PyPI - Plone Versions](https://img.shields.io/pypi/frameworkversions/plone/collective.multiworkflow)](https://pypi.org/project/collective.multiworkflow/)
[![npm](https://img.shields.io/npm/v/@plone-collective/volto-multiworkflow)](https://www.npmjs.com/package/@plone-collective/volto-multiworkflow)
[![npm Aurora](https://img.shields.io/npm/v/@plone-collective/aurora-multiworkflow?label=npm%20aurora)](https://www.npmjs.com/package/@plone-collective/aurora-multiworkflow)

[![Documentation](https://img.shields.io/badge/docs-collective.github.io-0083be)](https://collective.github.io/collective-multiworkflow/)
[![Storybook](https://img.shields.io/badge/-Storybook-ff4785?logo=Storybook&logoColor=white&style=flat-square)](https://collective.github.io/collective-multiworkflow/storybook/)


[![GitHub contributors](https://img.shields.io/github/contributors/collective/collective-multiworkflow)](https://github.com/collective/collective-multiworkflow)
[![GitHub Repo stars](https://img.shields.io/github/stars/collective/collective-multiworkflow?style=social)](https://github.com/collective/collective-multiworkflow)

[![CI](https://github.com/collective/collective-multiworkflow/actions/workflows/main.yml/badge.svg)](https://github.com/collective/collective-multiworkflow/actions/workflows/main.yml)

</div>

Assign additional workflows to content types through behaviors, with full support in plone.restapi, Volto, and Plone Aurora.

## What it does 📋

Plone's `portal_workflow` has always supported *chains* — more than one workflow active on the same content type at the same time. This package makes that capability practical and behavior-driven.

When a content type provides a participating behavior, this add-on **appends** one or more extra workflows to that type's workflow chain. The type's configured chain is never replaced, and content that does not provide the behavior is left completely untouched.

- **Behavior-driven** — enable a behavior on a type, and its extra workflows come along. No manual `portal_workflow` chain editing per type.
- **`review_state` is never affected** — each additional workflow uses its own `state_variable`, so Plone's publication workflow keeps working exactly as before.
- **Workflow-aware helpers** — read and transition per-workflow state with `plone.api`-style functions, whose defaults behave identically to today's API.
- **REST API** — on participating content, the `@workflow` endpoint gains a `chain` key describing every workflow in the chain (state, state variable, available transitions, history), and its top-level `transitions` list is narrowed to the primary workflow so a client written before this package cannot show an unrelated workflow's transitions as publication actions.
  `@history` reports every workflow's transitions in one stream, each entry tagged with its `workflow_id` (`null` for versioning entries). Existing keys keep their values, and content that provides no participating behavior is served exactly the payload Plone has always served, with no `chain` key at all.
- **Volto** — the workflow control shows one selector per additional workflow alongside the publication one, and the history view attributes every entry to the workflow that recorded it. Both render exactly as upstream on content without additional workflows.
- **Searchable** — one `workflow_states` catalog index describes an object's whole chain, so additional states can be queried like any other index and a site gains no further indexes as behaviors contribute more workflows.
  Existing `review_state` collection criteria are rewritten onto it and keep working.
- **Import-safe** — `plone.exportimport` restores workflow state by writing it directly rather than by transitioning, which leaves an additional workflow's catalog entry stale. This package patches the importer so imported content is indexed correctly; the patch is written for upstreaming.
- **Ships no behavior of its own** — the worked example lives in the `collective.multiworkflow.demo` subpackage, which is not loaded by default.
  Installing the add-on changes nothing about your content types until you declare a behavior.

### Supported configuration

An additional workflow may manage permissions — a common reason to add one is precisely to control access the publication workflow does not. Each workflow rewrites only the permissions it declares, and a transition re-applies the mappings of the transitioning workflow alone, so the requirement is that the permission sets be **disjoint**:

- Each additional workflow must declare its own `state_variable`, never `review_state`. Declare `workflow_states`, the same name as the catalog index: `WorkflowTool._reindexWorkflowVariables` then keeps that index fresh on every transition at no cost. Sharing the name across workflows is safe, because DCWorkflow keys its status records by workflow id.
- Transition ids must be unique across every workflow in a type's chain.
- No two workflows in a chain may manage the same permission. Where they do, the mapping is left as whichever workflow transitioned last wrote it, until the other transitions or `portal_workflow.updateRoleMappings()` runs.
  `api.conflicting_permissions(obj)` reports any such overlap.

### Not in scope

- Placeful workflows (`CMFPlacefulWorkflow`) integration.
- Sub-workflows — a transition in one workflow triggering another. The chain model is concurrent, not hierarchical.
- Reconciling workflows that manage the *same* permission — this package reports the conflict rather than arbitrating it.
- Any change to `review_state` semantics.

## Documentation 📚

Full documentation lives in [`docs/`](./docs) and is published at [collective.github.io/collective-multiworkflow](https://collective.github.io/collective-multiworkflow/).

- **Start here:** [Add a second workflow to a content type](./docs/docs/tutorials/add-a-second-workflow.md) — build one end to end.
- **How-to guides:** [installing](./docs/docs/how-to-guides/install.md), [declaring a contribution](./docs/docs/how-to-guides/declare-additional-workflows.md), [writing a workflow that composes](./docs/docs/how-to-guides/write-a-composing-workflow.md), [searching by state](./docs/docs/how-to-guides/search-by-workflow-state.md).
- **Concepts:** [chains](./docs/docs/concepts/workflow-chains.md), [state variables](./docs/docs/concepts/state-variables.md), [permissions](./docs/docs/concepts/permissions.md).
- **Reference:** [Python API](./docs/docs/reference/api/index.md), [ZCML directive](./docs/docs/reference/zcml.md), [catalog index](./docs/docs/reference/catalog.md), [REST API](./docs/docs/reference/rest-api.md), [Volto add-on](./docs/docs/reference/volto.md).

## Install in your project 🔧

Install the backend package, and the add-on of the frontend your site runs: Volto or Plone Aurora. The backend one is enough on its own; each frontend one requires it.

### Backend

Requires Plone 6.2 and Python 3.11 or later.

```shell
uv add collective.multiworkflow
```

Then install **Multi-Workflow Support for Plone** from the add-ons control panel.

### Volto

Requires Volto 18 and above.

Add `@plone-collective/volto-multiworkflow` to your `package.json`.

```json
"addons": [
    "@plone-collective/volto-multiworkflow"
],
"dependencies": {
    "@plone-collective/volto-multiworkflow": "*"
}
```

> [!IMPORTANT]
> Adding the package to `dependencies` without listing it under `addons` installs the code but never registers it, so nothing is rendered.

### Plone Aurora

Requires Plone Aurora with `@plone/cmsui`.

Add `@plone-collective/aurora-multiworkflow` to the dependencies of your Plone Aurora app, then list it in its `registry.config.ts`, after `@plone/cmsui`: it replaces the CMS UI's history route.

```ts
import { addons } from '@plone/aurora/registry.config';

addons.push('@plone-collective/aurora-multiworkflow');

export { addons };
```

## Quick Start 🏁

### Prerequisites ✅

-   An [operating system](https://6.docs.plone.org/install/create-project-cookieplone.html#prerequisites-for-installation) that runs all the requirements mentioned.
-   [uv](https://6.docs.plone.org/install/create-project-cookieplone.html#uv)
-   [nvm](https://6.docs.plone.org/install/create-project-cookieplone.html#nvm)
-   [Node.js and pnpm](https://6.docs.plone.org/install/create-project.html#node-js) 24
-   [Make](https://6.docs.plone.org/install/create-project-cookieplone.html#make)
-   [Git](https://6.docs.plone.org/install/create-project-cookieplone.html#git)
-   [Docker](https://docs.docker.com/get-started/get-docker/) (optional)


### Installation 🔧

1.  Clone this repository, then change your working directory.

    ```shell
    git clone git@github.com:collective/collective-multiworkflow.git
    cd collective-multiworkflow
    ```

2.  Install this code base.

    ```shell
    make install
    ```


### Fire Up the Servers 🔥

1.  Create a new Plone site on your first run.

    ```shell
    make backend-create-site
    ```

2.  Start the backend at http://localhost:8080/.

    ```shell
    make backend-start
    ```

3.  In a new shell session, start Volto at http://localhost:3000/.

    ```shell
    make volto-start
    ```

4.  Or, instead, start Plone Aurora at http://localhost:3100/.

    ```shell
    make aurora-start
    ```

Voila! Your Plone site should be live and kicking! 🎉

### Local Stack Deployment 📦

Deploy a local Docker Compose environment that includes the following.

- Docker images for the backend, Volto, and Plone Aurora 🖼️
- A stack with a Traefik router and a ZEO database 🗃️
- Volto at [http://collective-multiworkflow.localhost](http://collective-multiworkflow.localhost), and Plone Aurora at [http://aurora.collective-multiworkflow.localhost](http://aurora.collective-multiworkflow.localhost) 🌐

Run the following commands in a shell session.

```shell
make stack-start
make stack-create-site
```

And... you're all set! Your Plone site is up and running locally! 🚀

## Project structure 🏗️

This is a [repoplone](https://github.com/plone/repoplone) monorepo: `repository.toml` lists its apps and packages.

| Folder | Holds |
| --- | --- |
| `packages/collective-multiworkflow/` | The Plone add-on `collective.multiworkflow`, plus its test suite |
| `packages/volto-multiworkflow/` | The Volto add-on `@plone-collective/volto-multiworkflow`, plus its Storybook stories |
| `packages/aurora-multiworkflow/` | The Plone Aurora add-on `@plone-collective/aurora-multiworkflow`, plus its Storybook stories |
| `packages/multiworkflow/` | The frontend core `@plone-collective/multiworkflow`: the types and helpers both add-ons build on |
| `backend/` | The backend app: `demo`, a Plone project that installs the add-on, and builds the backend image |
| `volto/` | The Volto app that develops the Volto add-on, runs its acceptance tests, and builds the Volto image |
| `aurora/` | The Plone Aurora app that develops the Aurora add-on, runs its acceptance tests, builds the Aurora image, and holds the repository's Storybook |
| `docs/` | The Sphinx documentation published at [collective.github.io/collective-multiworkflow](https://collective.github.io/collective-multiworkflow/) |

The virtual environment of the backend app, which the documentation shares, is `.venv` at the root of the repository.

### Why this structure? 🤔

- Both halves of the add-on live together, so a change to the REST API payload and the change to the component that reads it are one commit.
- GitHub Workflows are triggered per app, so a documentation change does not rebuild the frontend (refer to .github/workflows).
- The documentation can generate its API reference from the backend source and its REST examples from the backend test suite, because both are in the same checkout.

## Code quality assurance 🧐

To check your code against quality standards, run the following shell command.

```shell
make check
```

### Format the codebase

To format and rewrite the code base, ensuring it adheres to quality standards, run the following shell command.

```shell
make format
```

| Section | Tool | Description | Configuration |
| --- | --- | --- | --- |
| backend | Ruff | Python code formatting, imports sorting  | [`packages/collective-multiworkflow/pyproject.toml`](./packages/collective-multiworkflow/pyproject.toml) |
| backend | `zpretty` | XML and ZCML formatting  | -- |
| volto | ESLint | Fixes most common frontend issues | [`volto/.eslintrc.js`](./volto/.eslintrc.js) |
| volto | prettier | Format JS and Typescript code  | [`.prettierrc`](./.prettierrc) |
| volto | Stylelint | Format Styles (css, less, sass)  | [`volto/.stylelintrc`](./volto/.stylelintrc) |

Formatters can also be run within the `backend` or `volto` folders.

### Linting the codebase
or `lint`:

 ```shell
make lint
```

| Section | Tool | Description | Configuration |
| --- | --- | --- | --- |
| backend | Ruff | Checks code formatting, imports sorting  | [`packages/collective-multiworkflow/pyproject.toml`](./packages/collective-multiworkflow/pyproject.toml) |
| backend | Pyroma | Checks Python package metadata  | -- |
| backend | check-python-versions | Checks Python version information  | -- |
| backend | `zpretty` | Checks XML and ZCML formatting  | -- |
| volto | ESLint | Checks JS / Typescript lint | [`volto/.eslintrc.js`](./volto/.eslintrc.js) |
| volto | prettier | Check JS / Typescript formatting  | [`.prettierrc`](./.prettierrc) |
| volto | Stylelint | Check Styles (css, less, sass) formatting  | [`volto/.stylelintrc`](./volto/.stylelintrc) |
| volto | TypeScript | Checks the types of the Volto add-on | [`packages/volto-multiworkflow/tsconfig.dev.json`](./packages/volto-multiworkflow/tsconfig.dev.json) |

Linters can be run individually within the `backend` or `volto` folders.
`make -C backend typecheck` checks the type annotations of the backend with mypy.

## Internationalization 🌐

Generate translation files for Plone and Volto with ease:

```shell
make i18n
```

## Packages 📦

This repository holds four packages, released together and each under its own license.

| Package | Location | Registry | License |
| ------- | -------- | -------- | ------- |
| `collective.multiworkflow` | [packages/collective-multiworkflow/](./packages/collective-multiworkflow/) | [PyPI](https://pypi.org/project/collective.multiworkflow/) | GPL-2.0-only |
| `@plone-collective/volto-multiworkflow` | [packages/volto-multiworkflow/](./packages/volto-multiworkflow/) | [npm](https://www.npmjs.com/package/@plone-collective/volto-multiworkflow) | MIT |
| `@plone-collective/aurora-multiworkflow` | [packages/aurora-multiworkflow/](./packages/aurora-multiworkflow/) | [npm](https://www.npmjs.com/package/@plone-collective/aurora-multiworkflow) | MIT |
| `@plone-collective/multiworkflow` | [packages/multiworkflow/](./packages/multiworkflow/) | [npm](https://www.npmjs.com/package/@plone-collective/multiworkflow) | MIT |

The backend package is usable on its own: it needs no frontend to append workflows, index their states, or serve them over the REST API. The frontend add-ons require the backend, because everything they render comes from the `chain` key that backend adds to the `@workflow` payload. Both build on the frontend core, which has no dependency on a frontend.

### Releases 🚢

The packages share one version, in `version.txt`, written the Python way for the backend add-on (such as `1.0.0a3`) and the npm way for the others (`1.0.0-alpha.3`).
A maintainer cuts a release with [repoplone](https://github.com/plone/repoplone), which sets that version in every package, builds the changelogs from the news fragments, tags the release and creates it on GitHub:

```shell
uvx repoplone@2.0.0a5 release --dry-run a   # the next alpha, without committing, tagging or publishing
uvx repoplone@2.0.0a5 release a
```

Publishing the GitHub release runs the `release.yml` workflow, which publishes `collective.multiworkflow` to PyPI, and the core and both frontend add-ons to npm, the core first.
Both registries use trusted publishing: each package needs a trusted publisher for this repository, the `release.yml` workflow and the `release` environment.
A pre-release goes to the npm dist-tag named after it, such as `alpha`.

## Credits and acknowledgements 🙏

Generated using [Cookieplone (2.0.0b3)](https://github.com/plone/cookieplone) and [cookieplone-templates (61a8f90)](https://github.com/plone/cookieplone-templates/commit/61a8f90e5408ce0a5337e3fdf6723369a4864ee8) on 2026-08-07 16:01:41.322560. A special thanks to all contributors and supporters!
