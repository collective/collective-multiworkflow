/**
 * What the add-on's components need to render in a Storybook, as the app
 * gives it to them: the components of `@plone/layout` that the toolbar menu
 * uses from the registry, and the English translations. The Aurora app's
 * Storybook imports this module once, in its preview.
 */
import config from '@plone/registry';
import installLayoutComponents from '@plone/layout/config/components';
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';
// The CMS UI's messages and the add-on's, in one namespace, as the app has
// them.
import cmsui from '@plone/cmsui/locales/en/common.json';
import addon from '../locales/en/common.json';

const common = { ...cmsui, ...addon };

installLayoutComponents(config);

i18next.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  ns: ['common'],
  resources: { en: { common } },
  interpolation: { escapeValue: false },
  initAsync: false,
});
