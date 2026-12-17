/**
 * A static Redux store for the tests of the store-connected components, which
 * records what they dispatch.
 *
 * Like the stories' store, it never changes: the tests assert what a
 * component asks for, and what it renders from the state they give it.
 */

import { Provider } from 'react-redux';
import { IntlProvider } from 'react-intl';
import { MemoryRouter } from 'react-router-dom';
import type { ReactElement } from 'react';

export interface RecordingStore {
  /** Every action dispatched, in order. */
  actions: Array<{ type?: string; [key: string]: unknown }>;
  /** Wraps a component in the store, intl and a router at `pathname`. */
  wrap: (node: ReactElement, pathname?: string) => ReactElement;
}

/**
 * Build a store over `state`, merged over a base with `intl.locale`.
 *
 * @param state The store's state.
 */
export function recordingStore(state: Record<string, unknown>): RecordingStore {
  const actions: RecordingStore['actions'] = [];
  const fullState = { intl: { locale: 'en', messages: {} }, ...state };
  const store = {
    getState: () => fullState,
    subscribe: () => () => {},
    dispatch: (action: RecordingStore['actions'][number]) => {
      actions.push(action);
      return Promise.resolve(action);
    },
    replaceReducer: () => {},
  };
  return {
    actions,
    wrap: (node, pathname = '/doc') => (
      <Provider store={store as never}>
        {/* @ts-expect-error react-intl 3 types `IntlProvider` without `children`. */}
        <IntlProvider messages={{}} locale="en" defaultLocale="en">
          <MemoryRouter initialEntries={[pathname]}>{node}</MemoryRouter>
        </IntlProvider>
      </Provider>
    ),
  };
}
