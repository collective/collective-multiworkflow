import type { ConfigType } from '@plone/registry';
import { MultiworkflowToolbar } from '../components/MultiworkflowToolbar/MultiworkflowToolbar';

/**
 * The header slot renders on every page of the public UI, inside the
 * provider of the toolbar's pluggables: the component renders nothing in the
 * header, and plugs its menu in the toolbar.
 */
export default function install(config: ConfigType) {
  config.registerSlotComponent({
    name: 'MultiworkflowToolbar',
    slot: 'header',
    component: MultiworkflowToolbar,
  });

  return config;
}
