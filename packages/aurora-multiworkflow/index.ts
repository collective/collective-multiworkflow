import type { ConfigType } from '@plone/registry';
import installRoutes from './config/routes';
import installSlots from './config/slots';

/**
 * Multi-workflow support for Plone Aurora: a toolbar menu with the state and
 * the transitions of each additional workflow of a content item, and a
 * history that names the workflow of each entry. List it after `@plone/cmsui`
 * in the app's add-ons: it replaces the CMS UI's history route.
 */
export default function install(config: ConfigType) {
  installRoutes(config);
  installSlots(config);

  return config;
}
