import type { SearchQuery, SearchResultSet } from '@backstage/plugin-search-common';
import type { SearchApi } from '@backstage/plugin-search-react';

/** The search backend returns 25 results when the query has no `pageLimit`. */
const DEFAULT_PAGE_LIMIT = 25;

/** A cursor is the number of a page as Base64, like the one of the default search engine. */
export function encodePageCursor(page: number): string {
  return btoa(String(page));
}

export function decodePageCursor(pageCursor?: string): number {
  return pageCursor ? Number(atob(pageCursor)) : 0;
}

/**
 * Adds pages to a search API that returns all results at once, and tells a listener about
 * every query. The search backend does the paging for the search API of the search plugin.
 */
export function createPagedSearchApi(
  searchApi: SearchApi,
  onQuery?: (query: SearchQuery) => void,
): SearchApi {
  return {
    async query(query, options): Promise<SearchResultSet> {
      onQuery?.(query);
      const { results } = await searchApi.query(query, options);
      const pageLimit = query.pageLimit ?? DEFAULT_PAGE_LIMIT;
      const page = decodePageCursor(query.pageCursor);
      const offset = page * pageLimit;
      return {
        results: results.slice(offset, offset + pageLimit),
        numberOfResults: results.length,
        // A missing cursor says that there is no such page.
        nextPageCursor:
          results.length > offset + pageLimit ? encodePageCursor(page + 1) : undefined,
        previousPageCursor: page > 0 ? encodePageCursor(page - 1) : undefined,
      };
    },
  };
}
