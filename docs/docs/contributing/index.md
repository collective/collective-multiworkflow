---
myst:
  html_meta:
    "description": "Set up collective-multiworkflow for development, check a change, and update its documentation."
    "property=og:description": "Set up collective-multiworkflow for development, check a change, and update its documentation."
    "property=og:title": "Contribute to Multi-Workflow Support for Plone"
    "keywords": "Plone, collective.multiworkflow, contributing, development, repoplone"
---

(contributing-label)=

# 🤝 Contribute to Multi-Workflow Support for Plone

This guide shows you how to set up the repository for development, check a change, and update the documentation.
The repository is [`collective/collective-multiworkflow`](https://github.com/collective/collective-multiworkflow).

(contributing-layout-label)=

## 🧭 Find your way around

The repository is a [repoplone](https://github.com/plone/repoplone) monorepo.
`repository.toml` lists its apps and packages, and the `Makefile` and the CI read their settings from it.

| Folder | Holds |
| --- | --- |
| `backend/` | The backend app: `demo`, a Plone project that installs `collective.multiworkflow` and its example behavior. |
| `volto/` | The Volto app that develops the Volto add-on, with Volto checked out in `volto/core`. |
| `packages/collective-multiworkflow/` | The backend add-on `collective.multiworkflow`. |
| `packages/volto-multiworkflow/` | The Volto add-on `@plone-collective/volto-multiworkflow`. |
| `docs/` | This documentation. |

The `Makefile` at the root runs the targets of each folder.
`make help` lists them.

(contributing-prerequisites-label)=

## 📋 Install the prerequisites

-   Node.js 24, with pnpm through Corepack
-   Make, Git, and [jq](https://jqlang.org/)
-   [uv](https://docs.astral.sh/uv/), for the backend and to read `repository.toml`
-   Docker, for the container images and the local stack, optionally

(contributing-install-label)=

## 🚀 Install and start

```shell
git clone https://github.com/collective/collective-multiworkflow.git
cd collective-multiworkflow
make install
```

`make install` installs the backend app and the add-on in `.venv`, at the root of the repository, and the Volto app.

Create a site once, then start the backend and Volto, each in its own terminal session.

```shell
make backend-create-site
make backend-start
make volto-start
```

The backend serves the site `Plone` at `http://localhost:8080/Plone`, with `admin` as user and password.
The site has the example behavior, and example content: the Profile items of {doc}`/how-to-guides/install-the-demo`.
Volto runs at `http://localhost:3000`.

(contributing-checks-label)=

## ✅ Check a change

| Command | Checks |
| --- | --- |
| `make lint` | The backend's lint, and ESLint, Prettier, Stylelint, and the type check of the Volto add-on |
| `make format` | Fixes what `make lint` reports and can fix |
| `make test` | The tests of the backend add-on and of the demo project, and the unit tests of the Volto add-on |
| `make -C backend typecheck` | The type annotations of the backend add-on and of the demo project, with mypy |
| `make i18n` | The messages of both add-ons |
| `make storybook-build` | Builds the Storybook of the Volto add-on in `.storybook-build` |

The Storybook is published at [`collective.github.io/collective-multiworkflow/storybook`](https://collective.github.io/collective-multiworkflow/storybook/), next to this documentation.
Every story is also rendered by the unit tests of the Volto add-on.

(contributing-acceptance-label)=

## 🧪 Run the acceptance tests

The acceptance tests of the Volto app use Playwright.
They run against the acceptance server of the demo project, which `make acceptance-backend-start` starts from `backend/` on port 55001.
Its site has the add-on and its example behavior installed.

```shell
make -C volto install-acceptance
make acceptance-backend-start
make acceptance-volto-dev-start
make acceptance-volto-test
```

(contributing-docs-label)=

## 📚 Update the documentation

The documentation is a Sphinx project in `docs/`, written in MyST Markdown.
It builds with the virtual environment of the backend app, `.venv` at the root of the repository.

```shell
make docs-install
make docs-livehtml
```

`make docs-livehtml` serves the documentation at `http://localhost:8050`, and rebuilds it when a page changes.
Before you push, run the checks of CI from the `docs/` folder.

```shell
make -C docs html
make -C docs vale
make -C docs linkcheckbroken
```

The screenshots in `docs/docs/_static/tutorials/` are generated, never captured by hand.
`docs/scripts/capture_screenshots.py` creates a Profile through the REST API, moves it through both of its workflows, then photographs the workflow control and the history in Volto.
Start the backend and Volto, each in its own terminal session, then run the script.

```shell
make backend-create-site
make backend-start
make volto-start
make docs-screenshots
```

(contributing-news-label)=

## 📰 Add a news fragment

Each change needs a news fragment in the `news/` folder of the package it changes.
Changes to the repository itself go in the root `news/` folder.

| Package | Folder |
| --- | --- |
| `collective.multiworkflow` | `packages/collective-multiworkflow/news/` |
| `@plone-collective/volto-multiworkflow` | `packages/volto-multiworkflow/news/` |

Name the fragment after its issue and type, such as `15.internal`.
A change without an issue takes a `+` and a short name, such as `+history.bugfix`.
The types are `breaking`, `feature`, `bugfix`, `internal`, `documentation`, and `tests`.

`uvx --prerelease=allow repoplone changelog check` lists the folders that still need a fragment.

Each package keeps its own `CHANGELOG.md`, built from its own towncrier template.
The `CHANGELOG.md` at the root has, for each release, a section per package, named after it, and a `Project` section for the root `news/` folder.

(contributing-stack-label)=

## 🐳 Run the local stack

`docker-compose.yml` runs the backend and Volto images behind Traefik.

```shell
make stack-start
make stack-create-site
```

Volto then answers at `http://collective-multiworkflow.localhost`.
`make stack-rm` removes the stack and its data.

(contributing-release-label)=

## 🚢 Release the packages

Both packages share one version, in `version.txt`.
A maintainer cuts a release with repoplone.

```shell
uvx repoplone@2.0.0a5 release --dry-run a
uvx repoplone@2.0.0a5 release a
```

The first command shows the next alpha without committing, tagging, or publishing.
The second sets the version in every package, builds the changelogs from the news fragments, tags the release, and creates it on GitHub.

Publishing the GitHub release runs the `release.yml` workflow.
It publishes `collective.multiworkflow` to PyPI and `@plone-collective/volto-multiworkflow` to npm.
Both registries use trusted publishing for this repository, the `release.yml` workflow, and the `release` environment, so the workflow stores no token.
A pre-release goes to the npm dist-tag named after it, such as `alpha`.

To retry a release whose publishing failed, run the `release.yml` workflow by hand from `main`, with the tag of the release.
It skips the versions already on a registry.
