import { DefaultCatalogGraphApi } from '@backstage/plugin-catalog-graph';
import { describe, expect, it } from 'vitest';
import { createReviewGraphApi, relationRows } from './graphApi';
import { addReviews, reviewedEntities } from './reviewRelations';

describe('the catalog graph API', () => {
  it('knows the 14 relations of the catalog model in 7 pairs, and follows all', () => {
    const api = new DefaultCatalogGraphApi();
    expect(api.knownRelations).toHaveLength(14);
    expect(api.knownRelationPairs).toHaveLength(7);
    expect(api.defaultRelations).toEqual(api.knownRelations);
    expect(api.knownRelations).not.toContain('reviewerOf');
  });

  it('knows the reviews in the app, and does not follow the members by default', () => {
    const api = createReviewGraphApi();
    expect(api.knownRelations).toHaveLength(16);
    expect(api.knownRelationPairs.at(-1)).toEqual(['reviewerOf', 'reviewedBy']);
    expect(api.defaultRelations).toContain('reviewedBy');
    expect(api.defaultRelations).not.toContain('hasMember');
    expect(api.defaultRelations).not.toContain('memberOf');
  });

  it('takes a list of the relations to follow in place of the ones to hide', () => {
    const api = new DefaultCatalogGraphApi({
      defaultRelationTypes: { include: ['ownedBy', 'ownerOf', 'unknown'] },
    });
    // Only known relations are kept, in the order of the known relations.
    expect(api.defaultRelations).toEqual(['ownedBy', 'ownerOf']);
  });

  it('needs defaultRelationTypes when it gets options', () => {
    const options = { knownRelations: ['reviewerOf'] };
    expect(() => new DefaultCatalogGraphApi(options)).toThrow(TypeError);
  });
});

describe('relationRows', () => {
  it('has a row for every pair, and for every relation without a pair', () => {
    const rows = relationRows(
      new DefaultCatalogGraphApi({
        knownRelations: ['ownerOf', 'ownedBy', 'alone'],
        knownRelationPairs: [['ownerOf', 'ownedBy']],
        defaultRelationTypes: { exclude: ['alone'] },
      }),
    );
    expect(rows).toEqual([
      { relation: 'ownerOf', opposite: 'ownedBy', byDefault: true },
      { relation: 'alone', byDefault: false },
    ]);
  });
});

describe('addReviews', () => {
  it('adds the relation to both entities', () => {
    const relationsOf = (name: string) =>
      reviewedEntities.find((entity) => entity.metadata.name === name)?.relations ?? [];
    expect(relationsOf('team-web')).toContainEqual({
      type: 'reviewerOf',
      targetRef: 'component:default/shop-api',
    });
    expect(relationsOf('shop-api')).toContainEqual({
      type: 'reviewedBy',
      targetRef: 'group:default/team-web',
    });
    const untouched = { apiVersion: 'v1', kind: 'Group', metadata: { name: 'other' } };
    expect(addReviews([untouched], [])[0]).toBe(untouched);
  });
});
