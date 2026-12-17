import '@testing-library/jest-dom/vitest';
import config from '@plone/registry';
import installLayoutComponents from '@plone/layout/config/components';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en/common.json';

// The components of `@plone/layout` that the toolbar menu takes from the
// registry, as the app registers them.
installLayoutComponents(config);

// The add-on's English messages, as the app loads them.
i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  resources: { en: { common: en } },
  interpolation: { escapeValue: false },
});
