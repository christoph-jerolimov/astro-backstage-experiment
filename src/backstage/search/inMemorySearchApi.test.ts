import { describe, expect, it } from 'vitest';
import { createInMemorySearchApi } from './inMemorySearchApi';

const titles = async (query: Parameters<ReturnType<typeof createInMemorySearchApi>['query']>[0]) =>
  (await createInMemorySearchApi().query(query)).results.map((result) => result.document.title);

describe('createInMemorySearchApi', () => {
  it('returns all documents for an empty term, with their rank', async () => {
    const { results, numberOfResults } = await createInMemorySearchApi().query({ term: '' });

    expect(numberOfResults).toBe(5);
    expect(results.map((result) => result.type)).toEqual([
      'software-catalog',
      'software-catalog',
      'software-catalog',
      'faq',
      'faq',
    ]);
    expect(results.map((result) => result.rank)).toEqual([1, 2, 3, 4, 5]);
  });

  it('finds documents that have all words in their title or text', async () => {
    expect(await titles({ term: 'invoice' })).toEqual([
      'Invoice worker',
      'Who do I ask about invoices?',
    ]);
    expect(await titles({ term: 'Invoice  ORDER' })).toEqual(['Invoice worker']);
    expect(await titles({ term: 'nothing' })).toEqual([]);
  });

  it('limits the results to the types of the query', async () => {
    expect(await titles({ term: '', types: ['faq'] })).toEqual([
      'How do I deploy the shop?',
      'Who do I ask about invoices?',
    ]);
    expect(await titles({ term: 'shop', types: ['software-catalog'] })).toEqual([
      'Shop frontend',
      'Shop API',
    ]);
  });

  it('compares the filters with the fields of the documents', async () => {
    expect(await titles({ term: '', filters: { owner: 'team-web' } })).toEqual([
      'Shop frontend',
      'How do I deploy the shop?',
    ]);
    // A list of values, as a filter with checkboxes sends it.
    expect(await titles({ term: '', filters: { lifecycle: ['experimental'] } })).toEqual([
      'Invoice worker',
    ]);
    // Filters without a value don't filter.
    expect(await titles({ term: '', filters: { lifecycle: [], owner: '' } })).toHaveLength(5);
  });
});
