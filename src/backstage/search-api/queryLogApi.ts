import { createApiRef } from '@backstage/frontend-plugin-api';
import type { SearchQuery } from '@backstage/plugin-search-common';

/** The queries that the search API of the app got. Not a part of Backstage. */
export class QueryLog {
  #queries: SearchQuery[] = [];
  #listeners = new Set<() => void>();

  add = (query: SearchQuery) => {
    // A new array for every query: React compares the lists to know when to render.
    this.#queries = [...this.#queries, query];
    this.#listeners.forEach((listener) => listener());
  };

  getQueries = () => this.#queries;

  subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };
}

export const queryLogApiRef = createApiRef<QueryLog>().with({
  id: 'plugin.search.query-log',
  pluginId: 'search',
});
