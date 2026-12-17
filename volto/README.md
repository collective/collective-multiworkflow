# Multi-Workflow: Volto app

The `volto` app of this repository: a Volto project to develop and try [`@plone-collective/volto-multiworkflow`](../packages/volto-multiworkflow/).
It is not published.

Volto is checked out in `core/` by `mrs-developer`, and the pnpm workspace installs the add-on from `../packages/volto-multiworkflow`.
`volto.config.js` registers it.

## Development

From the root of the repository, with the backend running (`make backend-start`):

```shell
make volto-install
make volto-start
```

The site is at http://localhost:3000.

In this folder:

| Command | What it does |
| --- | --- |
| `make lint` | ESLint, Prettier, Stylelint and the add-on's type check |
| `make format` | Fix what `make lint` reports |
| `make test` | The add-on's unit tests, with Vitest |
| `make i18n` | Sync the add-on's translations |
| `make storybook-start` | The add-on's Storybook, on port 6006 |

## Acceptance tests

The Playwright acceptance tests are in `acceptance/`, run against the demo project's acceptance server from `../backend`.
See [`acceptance/README.md`](acceptance/README.md).

## Container image

The image builds from the root of the repository, so it can copy the add-on next to the app:

```shell
docker build . -f volto/Dockerfile
```
