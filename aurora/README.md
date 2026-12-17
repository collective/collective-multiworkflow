# Plone Aurora app of collective-multiworkflow

This folder is a Plone Aurora app that installs the add-on [`@plone-collective/aurora-multiworkflow`](../packages/aurora-multiworkflow) from `../packages/aurora-multiworkflow`, and the frontend core it shares with the Volto add-on, [`@plone-collective/multiworkflow`](../packages/multiworkflow), from `../packages/multiworkflow`.
It's where the add-on is developed and tested.

It's a standard React Router app: `app/`, `react-router.config.ts` and `vite.config.ts` come with `@plone/aurora`, from npm.
The add-on and the app take their dependency versions from the pnpm catalog of `@plone/aurora`, with `catalog:`.
The version of `@plone/aurora` is in the `configDependencies` of `pnpm-workspace.yaml`, and `.pnpmfile.cjs` loads its catalog.
To upgrade Plone Aurora, run `pnpm add --config @plone/aurora@<version>`, update `AURORA_VERSION` in the `Dockerfile`, then run `make install`.

## Prerequisites

-   [Node.js](https://6.docs.plone.org/install/create-project.html#node-js)
-   [Make](https://6.docs.plone.org/install/create-project.html#make)
-   [uv](https://docs.astral.sh/uv/), for the acceptance backend, which runs from `../backend`

Install and enable the latest Corepack. Corepack will resolve the pnpm version
pinned by this app's `packageManager` field.

```shell
npm install --global corepack@latest
corepack enable
```

## Start developing

Install the app, and build the core.

```shell
make install
```

The app runs against the Plone site of the repository's backend, with `collective.multiworkflow`.
From the repository's root, install the backend, create the site, then start it.

```shell
make backend-install
make backend-create-site
make backend-start
```

In a separate terminal session, start Plone Aurora on http://localhost:3100.

```shell
make start
```

To check the add-on against a site without `collective.multiworkflow`, start a Docker-based backend with `make backend-docker-start`: the toolbar then has no menu of additional workflows.

Run `make help` to list the available commands.

## Develop against an unreleased Plone Aurora

The app installs the released Plone Aurora packages from npm.
To develop against a branch of Plone Aurora that isn't released yet, check it out in `core/`.

```shell
make core
```

It clones the `main` branch of Plone Aurora in `core/`, links every `@plone/*` package to the one in `core/packages`, and builds them.
Choose another branch, or your fork, with `CORE_BRANCH` and `CORE_REPOSITORY`.

```shell
make core CORE_BRANCH=my-feature CORE_REPOSITORY=git@github.com:me/aurora.git
```

`make start` then uses the source of the checkout, and reloads when you change it.
After you pull changes in `core/`, run `make install build-core`.

`pnpm-lock.yaml` doesn't change while `core/` exists, so you can't commit the checkout's versions by mistake.
`.pnpmfile.cjs` does the linking, and only when `core/` exists.
CI and the Docker image use the released packages: a frozen install refuses the checkout, and `.dockerignore` leaves it out.

To use the released packages again, remove the checkout.

```shell
make remove-core
```

## Code quality

```shell
make lint       # ESLint, Prettier and Stylelint, in analyze mode
make format     # ESLint, Prettier and Stylelint, in fix mode
make typecheck  # tsc on the app and the add-on
make i18n       # Check that the add-on's translations have the same keys
make test       # Unit tests of the add-on
```

Plone Aurora has no message extraction: the translations of the add-on are in `../packages/aurora-multiworkflow/locales/<language>/common.json`.

## Storybook

The app's Storybook has the guides and the stories of the add-on:

```shell
make storybook-start    # Start Storybook on http://localhost:6106
make storybook-build    # Build Storybook in .storybook-build
make storybook-test     # Test every story of the build (render, play functions, accessibility)
```

`make storybook-start` in the repository's root also starts the Volto app's Storybook, and shows it in this one as a reference.
See "Working on this Storybook" in its guides.

## Acceptance tests

The acceptance tests in `acceptance/tests` use [Playwright](https://playwright.dev/).
The first time, install the browser.

```shell
make install-acceptance
```

Then, each in its own terminal session, start the acceptance backend, the frontend, and the Playwright interactive test runner.

```shell
make acceptance-backend-start
make acceptance-frontend-dev-start
make acceptance-test
```

To run the tests headless instead, use `make ci-acceptance-test`.
See `acceptance/README.md` for the helpers the tests use.
