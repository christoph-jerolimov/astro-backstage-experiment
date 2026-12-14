import { createApiRef, type AppLifecycleApi } from '@backstage/frontend-plugin-api';

/** Keeps what the app lifecycle API said, from the first use of this API on. */
export interface StartupLogApi {
  getEntries(): string[];
  subscribe(listener: () => void): () => void;
}

export const startupLogApiRef = createApiRef<StartupLogApi>().with({
  id: 'plugin.startup.log',
  pluginId: 'startup',
});

function describe(lifecycleApi: AppLifecycleApi): string {
  return `isFinalized() returns ${lifecycleApi.isFinalized()}`;
}

export function createStartupLog(lifecycleApi: AppLifecycleApi): StartupLogApi {
  // `getEntries` returns the same array until there is a new entry, as
  // `useSyncExternalStore` asks for.
  let entries = [`The log starts: ${describe(lifecycleApi)}`];
  const listeners = new Set<() => void>();

  // The listener gets no arguments, it reads the state from the API. This API lives as long
  // as the app, so it never removes the subscription.
  lifecycleApi.subscribe(() => {
    entries = [...entries, `The listener runs: ${describe(lifecycleApi)}`];
    listeners.forEach((listener) => listener());
  });

  return {
    getEntries: () => entries,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
