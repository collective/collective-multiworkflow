# Multi-Workflow: demo project

The `backend` app of this repository: `demo`, a Plone project to develop and try [`collective.multiworkflow`](../packages/collective-multiworkflow/).
It is not published.

`demo` installs the add-on from `../packages/collective-multiworkflow`, through `mx.ini`.
Its profile, `demo:default`, installs `collective.multiworkflow:default` and the add-on's example behavior, `collective.multiworkflow.demo:demo`, which gives the **Profile** content type a membership workflow beside the publication one.

`make create-site` creates the Plone site `Plone`, a Volto site with the demo profile and example content, for the Volto app in `../volto`.
Set `DELETE_EXISTING=1` to recreate it, and `EXAMPLE_CONTENT=0` to leave the example content out.

## Development

From the root of the repository:

```shell
make backend-install
make backend-create-site
make backend-start
```

The virtual environment is in `.venv`, at the root of the repository.
The documentation in `../docs` builds with it too.

`make test` runs the tests of the add-on, in `../packages/collective-multiworkflow/tests`, and those of the demo project, in `tests`.
`make test-coverage` runs the add-on's with coverage.
`make lint`, `make format` and `make typecheck` check both.

`make acceptance-backend-start` starts the backend of the acceptance tests of the Volto app on port 55001, with the layer `demo.testing.ACCEPTANCE_TESTING`: a Volto site with the add-on and its example behavior installed.

The container images build from the root of the repository, so they can copy the add-on next to the demo project:

```shell
docker build . -f backend/Dockerfile
```
