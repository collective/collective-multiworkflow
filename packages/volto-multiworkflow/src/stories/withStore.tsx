/**
 * A Storybook decorator supplying a read-only Redux store.
 *
 * Several components below the ones this add-on ships read from the store even
 * when they take everything they draw as props: Volto's `FormattedDate` reads
 * `state.intl.locale`, for instance. Rather than stub those components, the
 * stories hand them a store with just enough state in it.
 *
 * The slices a story gives never change: their reducers ignore every action,
 * which is what a story wants — the rendered output stays the one the fixture
 * describes, and a click cannot quietly navigate away from it. The one slice
 * that does change is Volto's `lazyLibraries`, so that `injectLazyLibs` can
 * load react-select for the workflow control, as in Volto: it loads it with a
 * thunk, so the store runs thunks too.
 */

import { Provider } from 'react-redux';
import { applyMiddleware, combineReducers, createStore } from 'redux';
import type { Middleware } from 'redux';
import lazyLibraries from '@plone/volto/reducers/lazyLibraries/lazyLibraries';
import type { ComponentType, ReactElement } from 'react';
import type { MultiWorkflowState } from '../types';

export interface StoryState {
  intl?: { locale: string; messages?: Record<string, string> };
  multiworkflow?: MultiWorkflowState;
  [key: string]: unknown;
}

const baseState: StoryState = {
  intl: { locale: 'en', messages: {} },
};

/** Run a dispatched function, as `redux-thunk` does in Volto. */
const thunk: Middleware = (store) => (next) => (action) =>
  typeof action === 'function'
    ? action(store.dispatch, store.getState)
    : next(action);

function makeStore(state: StoryState) {
  const fixed = Object.fromEntries(
    Object.entries(state).map(([key, value]) => [
      key,
      (slice: unknown = value) => slice,
    ]),
  );
  return createStore(
    combineReducers({ ...fixed, lazyLibraries }),
    applyMiddleware(thunk),
  );
}

/**
 * Build a decorator wrapping a story in a `Provider`.
 *
 * @param state Merged over a base that always carries `intl.locale`.
 */
export function withStore(state: StoryState = {}) {
  return function StoreDecorator(Story: ComponentType): ReactElement {
    const store = makeStore({ ...baseState, ...state });
    return (
      <Provider store={store as never}>
        <Story />
      </Provider>
    );
  };
}
