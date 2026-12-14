import type { SearchQuery } from '@backstage/plugin-search-common';
import { describe, expect, it } from 'vitest';
import { createInMemorySearchApi } from '../search/inMemorySearchApi';
import { createPagedSearchApi, decodePageCursor, encodePageCursor } from './pagedSearchApi';

const titles = (results: { document: { title: string } }[]) =>
  results.map((result) => result.document.title);

describe('createPagedSearchApi', () => {
  it('returns one page, with cursors for the pages around it', async () => {
    const searchApi = createPagedSearchApi(createInMemorySearchApi());

    const first = await searchApi.query({ term: '', pageLimit: 2 });
    expect(titles(first.results)).toEqual(['Shop frontend', 'Shop API']);
    expect(first.numberOfResults).toBe(5);
    expect(first.previousPageCursor).toBeUndefined();

    const second = await searchApi.query({
      term: '',
      pageLimit: 2,
      pageCursor: first.nextPageCursor,
    });
    expect(second.results.map((result) => result.rank)).toEqual([3, 4]);
    expect(second.previousPageCursor).toBe(encodePageCursor(0));

    const third = await searchApi.query({
      term: '',
      pageLimit: 2,
      pageCursor: second.nextPageCursor,
    });
    expect(third.results).toHaveLength(1);
    expect(third.nextPageCursor).toBeUndefined();
  });

  it('returns all results of a small index without a page limit', async () => {
    const searchApi = createPagedSearchApi(createInMemorySearchApi());

    const { results, nextPageCursor } = await searchApi.query({ term: '', types: ['faq'] });

    expect(results).toHaveLength(2);
    expect(nextPageCursor).toBeUndefined();
  });

  it('tells the listener about every query', async () => {
    const queries: SearchQuery[] = [];
    const searchApi = createPagedSearchApi(createInMemorySearchApi(), (query) =>
      queries.push(query),
    );

    await searchApi.query({ term: 'shop', filters: { owner: 'team-web' } });

    expect(queries).toEqual([{ term: 'shop', filters: { owner: 'team-web' } }]);
  });

  it('writes the number of a page into a cursor', () => {
    expect(encodePageCursor(1)).toBe('MQ==');
    expect(decodePageCursor('MQ==')).toBe(1);
    expect(decodePageCursor(undefined)).toBe(0);
  });
});
