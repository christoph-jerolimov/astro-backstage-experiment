import { describe, expect, it } from 'vitest';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import { entities } from '../catalog/entities';
import { examples, formatQuery, runQuery, type CatalogQuery } from './queries';

const catalogApi = new BrowserCatalogClient({ entities });

async function run(title: string) {
  const example = examples.find((one) => one.title === title)!;
  const result = await runQuery(catalogApi, example.query);
  return { ...result, response: result.response && JSON.parse(result.response) };
}

describe('the example queries', () => {
  it('filters, sorts and picks fields with getEntities', async () => {
    expect((await run('Components of a type')).response).toEqual({
      items: [
        { kind: 'Component', metadata: { name: 'shop-api' } },
        { kind: 'Component', metadata: { name: 'invoice-worker' } },
      ],
    });
    expect((await run('What a team owns')).response).toEqual({
      items: [
        { metadata: { name: 'invoice-worker' }, spec: { lifecycle: 'experimental' } },
        { metadata: { name: 'shop-api' }, spec: { lifecycle: 'production' } },
      ],
    });
  });

  it('gets entities by their refs, with an empty place for a missing one', async () => {
    expect((await run('One entity')).response.metadata.title).toBe('Shop API');
    expect((await run('Entities by their refs')).response).toEqual({
      items: [{ metadata: { title: 'Team Web' } }, null],
    });
    expect(
      await runQuery(catalogApi, { method: 'getEntityByRef', request: 'component:default/nope' }),
    ).toEqual({ response: 'undefined', next: undefined });
  });

  it('reads the pages of queryEntities with the cursor', async () => {
    const first = await run('A page of a sorted list');
    expect(first.response).toMatchObject({
      items: [{ metadata: { name: 'invoice-worker' } }, { metadata: { name: 'shop-api' } }],
      totalItems: 3,
    });
    expect(first.next).toEqual({
      method: 'queryEntities',
      request: {
        cursor: first.response.pageInfo.nextCursor,
        limit: 2,
        fields: ['metadata.name'],
      },
    });

    const second = await runQuery(catalogApi, first.next as CatalogQuery);
    expect(JSON.parse(second.response!)).toMatchObject({
      items: [{ metadata: { name: 'shop-frontend' } }],
      totalItems: 3,
      pageInfo: { prevCursor: expect.any(String) },
    });
    expect(second.next).toBeUndefined();
  });

  it('searches with a text and with operators', async () => {
    expect((await run('A search for a text')).response.items).toEqual([
      { metadata: { title: 'Shop frontend' } },
      { metadata: { title: 'Shop API' } },
    ]);
    expect((await run('A query with operators')).response.items).toEqual([
      { metadata: { name: 'invoice-worker' } },
    ]);
  });

  it('counts the values of fields', async () => {
    expect((await run('Counts of values')).response).toEqual({
      facets: {
        kind: [
          { value: 'Component', count: 3 },
          { value: 'Group', count: 2 },
        ],
        'spec.type': [
          { value: 'website', count: 1 },
          { value: 'service', count: 2 },
          { value: 'team', count: 2 },
        ],
      },
    });
  });

  it('reports what the catalog in memory can not do', async () => {
    expect(await run('The locations')).toEqual({
      error: 'NotImplementedError: Method not implemented.',
      response: undefined,
    });
  });

  it('formats a query as code', () => {
    expect(formatQuery({ method: 'getLocations' })).toBe('catalogApi.getLocations()');
    expect(formatQuery({ method: 'getEntityByRef', request: 'group:default/team-web' })).toBe(
      'catalogApi.getEntityByRef("group:default/team-web")',
    );
    expect(formatQuery(examples[7].query)).toBe(
      'catalogApi.getEntityFacets({"facets":["kind","spec.type"]})',
    );
  });
});
