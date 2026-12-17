/**
 * The types of `@plone/layout/components/Pluggable`, which ships JavaScript
 * without declarations: what this add-on uses of it.
 */
declare module '@plone/layout/components/Pluggable' {
  import type { ComponentType, ReactNode } from 'react';

  /** Renders its children in the pluggable named `pluggable`, as `id`. */
  export const Plug: ComponentType<{
    pluggable: string;
    id: string;
    dependencies?: unknown[];
    children?: ReactNode;
  }>;

  /** Renders what the plugs of `name` hold. */
  export const Pluggable: ComponentType<{ name: string }>;

  /** Holds the pluggables of the page. */
  export const PluggablesProvider: ComponentType<{ children?: ReactNode }>;
}
