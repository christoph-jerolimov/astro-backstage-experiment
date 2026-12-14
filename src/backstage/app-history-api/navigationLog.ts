import type { AppHistoryApi, AppHistorySnapshot } from '@backstage/frontend-plugin-api';

export interface NavigationLogApi {
  /** One line for every navigation, oldest first. The same array until the next navigation. */
  getLines(): string[];
  subscribe(listener: () => void): () => void;
}

/** The action and the target of a snapshot, like `PUSH /rooms?floor=2`. */
export function describeSnapshot({ action, location }: AppHistorySnapshot): string {
  // The first snapshot of an app has no action: nothing has navigated yet.
  return `${action ?? 'START'} ${location.pathname}${location.search}${location.hash}`;
}

/**
 * Listens to the app history and keeps a line for every navigation. This runs outside of
 * React, a utility API is created once and lives as long as the app.
 */
export function createNavigationLog(appHistoryApi: AppHistoryApi): NavigationLogApi {
  // A listener is not called when it subscribes, the current snapshot is read directly.
  let lines = [describeSnapshot(appHistoryApi.getSnapshot())];
  const listeners = new Set<() => void>();

  appHistoryApi.subscribe(() => {
    // The snapshot is updated before the listeners are called.
    lines = [...lines, describeSnapshot(appHistoryApi.getSnapshot())];
    for (const listener of [...listeners]) {
      listener();
    }
  });

  return {
    getLines: () => lines,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}
