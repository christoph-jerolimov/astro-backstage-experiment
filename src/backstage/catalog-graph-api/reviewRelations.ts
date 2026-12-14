import { stringifyEntityRef, type Entity } from '@backstage/catalog-model';
import { graphEntities } from '../graph-intro/graphCatalog';

/**
 * A pair of relations that the catalog model does not have: a team reviews the changes of a
 * component. The first name is the primary one, the graph draws its line in this direction.
 */
export const reviewPair: [string, string] = ['reviewerOf', 'reviewedBy'];

export interface Review {
  /** The ref of the team that reviews. */
  reviewer: string;
  /** The ref of the entity that it reviews. */
  reviewed: string;
}

/**
 * Adds the relations of the reviews to a list of entities, in both directions. In a company a
 * processor of the catalog backend does this, the frontend only gets the result.
 */
export function addReviews(entities: Entity[], reviews: Review[]): Entity[] {
  const [reviewerOf, reviewedBy] = reviewPair;
  return entities.map((entity) => {
    const ref = stringifyEntityRef(entity);
    const added = reviews.flatMap(({ reviewer, reviewed }) => [
      ...(ref === reviewer ? [{ type: reviewerOf, targetRef: reviewed }] : []),
      ...(ref === reviewed ? [{ type: reviewedBy, targetRef: reviewer }] : []),
    ]);
    return added.length > 0
      ? { ...entity, relations: [...(entity.relations ?? []), ...added] }
      : entity;
  });
}

/** The catalog of the app: the two systems of the other posts, and one review. */
export const reviewedEntities = addReviews(graphEntities, [
  { reviewer: 'group:default/team-web', reviewed: 'component:default/shop-api' },
]);
