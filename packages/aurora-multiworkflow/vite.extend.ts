import type { UserConfig } from 'vite';

/**
 * Pre-bundles what the toolbar menu imports, in development, so that the
 * first page with the toolbar doesn't make Vite reload it.
 */
export default function extendViteConfig(config: UserConfig): UserConfig {
  return {
    ...config,
    optimizeDeps: {
      ...config.optimizeDeps,
      include: [
        ...(config.optimizeDeps?.include ?? []),
        '@plone-collective/aurora-multiworkflow > @plone-collective/multiworkflow',
        '@plone-collective/aurora-multiworkflow > @plone/icons',
      ],
    },
  };
}
