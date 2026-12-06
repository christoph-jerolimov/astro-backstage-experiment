import { CATALOG_FILTER_EXISTS } from '@backstage/catalog-client';
import { InMemoryCatalogClient } from '@backstage/catalog-client/testUtils';
import type { Entity } from '@backstage/catalog-model';
import { describe, expect, it } from 'vitest';
import { BrowserCatalogClient, expandFilter } from './BrowserCatalogClient';

function component(name: string, type: string, owner: string): Entity {
  return {
    apiVersion: 'backstage.io/v1alpha1',
    kind: 'Component',
    metadata: { namespace: 'default', name },
    spec: { type, lifecycle: 'production', owner },
    relations: [{ type: 'ownedBy', targetRef: `group:default/${owner}` }],
  };
}

const entities = [
  component('shop', 'website', 'team-web'),
  component('api', 'service', 'team-backend'),
  component('worker', 'service', 'team-backend'),
  component('search', 'service', 'team-web'),
];

const names = (items: (Entity | undefined)[]) => items.map((item) => item?.metadata.name);

/** What the card of the org plugin asks: some kinds, owned by some groups. */
const ownedByWeb = {
  kind: ['Component', 'API'],
  'relations.ownedBy': ['group:default/team-web', 'group:default/team-search'],
};

describe('expandFilter', () => {
  it('makes an entry for every pair of values of two lists', () => {
    expect(
      expandFilter({ kind: ['Component', 'API'], 'spec.type': ['service', 'website'] }),
    ).toEqual([
      { kind: 'Component', 'spec.type': 'service' },
      { kind: 'Component', 'spec.type': 'website' },
      { kind: 'API', 'spec.type': 'service' },
      { kind: 'API', 'spec.type': 'website' },
    ]);
  });

  it('keeps single values, and the value that asks for a key to exist', () => {
    expect(
      expandFilter([
        { kind: 'Component', 'metadata.annotations.example.com/docs': CATALOG_FILTER_EXISTS },
        { kind: ['Group'] },
      ]),
    ).toEqual([
      { kind: 'Component', 'metadata.annotations.example.com/docs': CATALOG_FILTER_EXISTS },
      { kind: 'Group' },
    ]);
  });

  it('matches nothing for an empty list, as a filter without a value for a key', () => {
    expect(expandFilter({ kind: [], 'spec.type': 'service' })).toEqual([]);
  });
});

describe('BrowserCatalogClient', () => {
  const client = new BrowserCatalogClient({ entities });

  it('uses all keys of a filter with more than one list', async () => {
    // The client that it extends ignores the owners.
    const original = await new InMemoryCatalogClient({ entities }).getEntities({
      filter: ownedByWeb,
    });
    expect(names(original.items)).toEqual(['shop', 'api', 'worker', 'search']);

    const { items } = await client.getEntities({ filter: ownedByWeb });
    expect(names(items)).toEqual(['shop', 'search']);
  });

  it('filters queries, also on the next page', async () => {
    const filter = {
      kind: ['Component'],
      'spec.type': ['service'],
      'spec.owner': ['team-backend'],
    };
    const first = await client.queryEntities({ filter, limit: 1 });
    expect(names(first.items)).toEqual(['api']);
    expect(first.totalItems).toBe(2);

    const second = await client.queryEntities({ cursor: first.pageInfo.nextCursor!, limit: 1 });
    expect(names(second.items)).toEqual(['worker']);
    expect(second.pageInfo.nextCursor).toBeUndefined();
  });

  it('filters facets and entities by their refs', async () => {
    const { facets } = await client.getEntityFacets({ facets: ['spec.type'], filter: ownedByWeb });
    expect(facets['spec.type']).toHaveLength(2);
    expect(facets['spec.type']).toEqual(
      expect.arrayContaining([
        { value: 'service', count: 1 },
        { value: 'website', count: 1 },
      ]),
    );

    const { items } = await client.getEntitiesByRefs({
      entityRefs: ['component:default/shop', 'component:default/api'],
      filter: ownedByWeb,
    });
    expect(names(items)).toEqual(['shop', undefined]);
  });

  it('answers requests without a filter as before', async () => {
    expect(names((await client.getEntities()).items)).toHaveLength(4);
    expect((await client.queryEntities()).totalItems).toBe(4);
  });
});
