import { defineConfig } from 'vitest/config';
import voltoVitestConfig from '@plone/volto/vitest.config.mjs';
import path from 'path';

// This package lives in `packages/`, outside the Volto app in `volto/`, so Vite
// finds no workspace above it and serves only this package's files. Allow the
// whole repository: the Volto app (Volto in `volto/core`, `node_modules`) and
// the other packages.
const server = {
  fs: {
    allow: [path.resolve(__dirname, '../..')],
  },
};

const alias = {
  '@plone/volto': path.resolve(
    __dirname,
    '../../volto/core/packages/volto/src',
  ),
};

// Volto's config declares one Vitest project for Volto and one for
// volto-slate, with roots relative to Volto. Keep the Volto project only, run
// it on this package, and give it the settings above: an inline project does
// not inherit them from the root config.
const voltoProjects = voltoVitestConfig.test?.projects;
const test = voltoProjects
  ? {
      ...voltoVitestConfig.test,
      projects: [
        {
          ...voltoProjects[0],
          server,
          resolve: {
            ...voltoProjects[0].resolve,
            alias: { ...voltoProjects[0].resolve?.alias, ...alias },
          },
          test: { ...voltoProjects[0].test, root: __dirname },
        },
      ],
    }
  : voltoVitestConfig.test;

export default defineConfig({
  ...voltoVitestConfig,
  server,
  resolve: {
    ...voltoVitestConfig.resolve,
    alias: { ...voltoVitestConfig.resolve?.alias, ...alias },
  },
  test,
});
