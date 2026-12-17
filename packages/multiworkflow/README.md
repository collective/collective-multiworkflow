# Frontend core of collective.multiworkflow

`@plone-collective/multiworkflow` holds what the frontend add-ons of [`collective.multiworkflow`](../collective-multiworkflow) share, and what doesn't depend on a frontend:

- the TypeScript types of the payloads the backend serves: the `chain` of `@workflow`, the entries of `@history`, and the `workflow_states` of content and catalog summaries;
- the helpers that read them, such as `getAdditionalWorkflows`, `threadPreviousStates`, `formatStateChange`, `parseWorkflowState`, and `getAdditionalWorkflowStates`.

The Volto add-on [`@plone-collective/volto-multiworkflow`](../volto-multiworkflow) and the Plone Aurora add-on [`@plone-collective/aurora-multiworkflow`](../aurora-multiworkflow) build on it.
It has no dependencies, and no React.

```ts
import {
  getAdditionalWorkflows,
  type WorkflowInfo,
} from '@plone-collective/multiworkflow';

const workflow: WorkflowInfo = await response.json();
getAdditionalWorkflows(workflow.chain);
```

Each module can be imported on its own, as `@plone-collective/multiworkflow/chain`, `/history`, or `/states`.

## Development

The core is built with `tsup`, and the add-ons import its build.
The Volto app in `volto/` builds, lints, type checks, and tests it: `make install` and `make test` there, or at the root of the repository.

## License

MIT.
