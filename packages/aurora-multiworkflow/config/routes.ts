import type { ConfigType } from '@plone/registry';

/** The resource route of the toolbar menu, before the content's path. */
export const MULTIWORKFLOW_ROUTE = '/@multiworkflow';

/** The id of the CMS UI's history route, which this add-on replaces. */
export const CMSUI_HISTORY_ROUTE = '@plone/cmsui/routes/history';

/**
 * `/@multiworkflow/<content path>`, the resource route the toolbar menu
 * reads the workflow chain from and runs a transition through, with the
 * Plone client of the request. Resources take a single `@`: Aurora doesn't
 * load the content for them.
 *
 * `/@@history/<content path>` keeps its path and its id: only its file
 * changes, to the history that names the workflow of each entry.
 */
export default function install(config: ConfigType) {
  config.registerRoute({
    type: 'prefix',
    path: MULTIWORKFLOW_ROUTE.slice(1),
    children: [
      {
        type: 'route',
        path: '*',
        file: '@plone-collective/aurora-multiworkflow/routes/multiworkflow.ts',
      },
    ],
  });
  config.overrideRoute(CMSUI_HISTORY_ROUTE, {
    file: '@plone-collective/aurora-multiworkflow/routes/history.tsx',
  });

  return config;
}
