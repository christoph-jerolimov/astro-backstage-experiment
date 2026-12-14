import {
  ALL_RELATION_PAIRS,
  ALL_RELATIONS,
  DefaultCatalogGraphApi,
  type CatalogGraphApi,
} from '@backstage/plugin-catalog-graph';
import { reviewPair } from './reviewRelations';

/** The relations that the graph does not follow until a viewer selects them. */
export const hiddenRelations = ['hasMember', 'memberOf'];

/**
 * The catalog graph API of the app: the relations of the plugin and the pair of the reviews.
 * The people of a team are not in a graph by default.
 */
export function createReviewGraphApi(): CatalogGraphApi {
  return new DefaultCatalogGraphApi({
    knownRelations: [...ALL_RELATIONS, ...reviewPair],
    knownRelationPairs: [...ALL_RELATION_PAIRS, reviewPair],
    // The class needs this option as soon as it gets options. `{ exclude: [] }` hides nothing.
    defaultRelationTypes: { exclude: hiddenRelations },
  });
}

export interface RelationRow {
  /** The primary relation of a pair, or a relation without a pair. */
  relation: string;
  /** The same relation from the other side. */
  opposite?: string;
  /** Whether a graph follows the relation before a viewer selects relations. */
  byDefault: boolean;
}

/** What the API says, as rows for a table: the pairs first, then the relations without one. */
export function relationRows(api: CatalogGraphApi): RelationRow[] {
  const inPairs = new Set(api.knownRelationPairs.flat());
  const byDefault = (relation: string) => api.defaultRelations.includes(relation);
  return [
    ...api.knownRelationPairs.map(([relation, opposite]) => ({
      relation,
      opposite,
      // A line of a merged pair is drawn when one of the two names is followed.
      byDefault: byDefault(relation) || byDefault(opposite),
    })),
    ...api.knownRelations
      .filter((relation) => !inPairs.has(relation))
      .map((relation) => ({ relation, byDefault: byDefault(relation) })),
  ];
}
