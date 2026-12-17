import { reactRouter } from '@react-router/dev/vite';
import { defineConfig, searchForWorkspaceRoot } from 'vite';
import { PloneAuroraVitePlugin } from '@plone/aurora/vite';

export default defineConfig({
  // `PloneAuroraVitePlugin()` goes before `reactRouter()`.
  plugins: [PloneAuroraVitePlugin(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
    // The add-on in `../packages` resolves React from this app, wherever the
    // importing file is: one copy of React in the app.
    dedupe: ['react', 'react-dom'],
  },
  server: {
    port: 3100,
    fs: {
      // The browser loads the route modules of the add-on, such as the one
      // its toolbar menu reads with a fetcher, from `../packages`: Vite
      // serves this app's folder alone otherwise.
      allow: [searchForWorkspaceRoot(process.cwd()), '../packages'],
    },
    watch: {
      // The reports and traces of the acceptance tests: a change there is no
      // reason to reload the page under test.
      ignored: ['**/acceptance/**', '**/playwright-report/**'],
    },
  },
});
