import { defineConfig } from 'tsup';

export default defineConfig({
  // One entry per module, so the add-ons can import a module on its own, as
  // `@plone-collective/multiworkflow/history`.
  entry: {
    index: 'src/index.ts',
    chain: 'src/chain.ts',
    history: 'src/history.ts',
    states: 'src/states.ts',
  },
  format: ['esm', 'cjs'],
  dts: true,
  splitting: true,
  sourcemap: true,
  clean: true,
  target: 'es2020',
});
