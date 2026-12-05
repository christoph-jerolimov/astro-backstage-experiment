import type {
  AppHistoryAction,
  AppHistoryApi,
  AppHistorySnapshot,
  AppLocation,
} from '@backstage/frontend-plugin-api';

const EXTERNAL_TARGET = /^([a-z][a-z0-9+.-]*:|\/\/)/i;

/**
 * An in-memory implementation of the Backstage app history.
 *
 * A Backstage app normally owns the browser URL. That does not work for an app that is
 * embedded in a page, and even less for two of them. With this history every app keeps
 * its own location in memory and never touches the address bar.
 */
export function createMemoryAppHistory(initialPath: string = '/'): AppHistoryApi {
  const listeners = new Set<() => void>();
  let nextKey = 0;

  const createEntry = (location: AppLocation) => ({ key: `entry-${nextKey++}`, location });
  const parse = (target: string, currentPathname: string, state?: unknown): AppLocation => {
    const url = new URL(target, `http://app${currentPathname}`);
    return { pathname: url.pathname, search: url.search, hash: url.hash, state };
  };

  const entries = [createEntry(parse(initialPath, '/'))];
  let index = 0;
  let snapshot: AppHistorySnapshot;

  const publish = (action?: AppHistoryAction) => {
    const { key, location } = entries[index];
    snapshot = { location, action, entry: { key, index }, length: entries.length };
    listeners.forEach((listener) => listener());
  };
  publish();

  return {
    navigate: (to: number | string, options?: { replace?: boolean; state?: unknown }) => {
      if (typeof to === 'number') {
        const target = Math.min(Math.max(index + to, 0), entries.length - 1);
        if (target !== index) {
          index = target;
          publish('POP');
        }
        return;
      }
      if (EXTERNAL_TARGET.test(to)) {
        window.open(to, '_blank', 'noopener');
        return;
      }
      const current = entries[index].location;
      // An empty target stays on the current page, but clears query and hash.
      const location = parse(to === '' ? current.pathname : to, current.pathname, options?.state);
      if (options?.replace) {
        entries[index] = { key: entries[index].key, location };
        publish('REPLACE');
      } else {
        entries.splice(index + 1, entries.length, createEntry(location));
        index += 1;
        publish('PUSH');
      }
    },
    getSnapshot: () => snapshot,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    createHref: (to: string) => {
      if (EXTERNAL_TARGET.test(to)) {
        return to;
      }
      const { pathname, search, hash } = parse(to, entries[index].location.pathname);
      return `${pathname}${search}${hash}`;
    },
  };
}
