import { stringifyEntityRef, type Entity } from '@backstage/catalog-model';
import { addRelations } from '../portal/addRelations';
import { parseCatalog } from '../portal/parseCatalog';
import { catalogFiles } from '../portal/portalCatalog';
import payments from './catalog/payments.yaml?raw';

/** The file of the second system, to show it in the post. */
export const paymentsFile = payments;

/**
 * The catalog of the post: the shop of the other posts, and a second system that reads the
 * orders of the shop. The relations are added as the catalog backend adds them.
 */
export const graphEntities: Entity[] = addRelations(
  [
    catalogFiles.shop,
    catalogFiles.shopFrontend,
    catalogFiles.shopApi,
    catalogFiles.invoiceWorker,
    catalogFiles.org,
    payments,
  ].flatMap(parseCatalog),
);

/**
 * The pairs of relations that the graph knows. Every relation of the catalog has two names,
 * one for each direction. The first name of a pair is the one that the simplified graph draws.
 */
export const relationPairs: [string, string][] = [
  ['ownerOf', 'ownedBy'],
  ['consumesApi', 'apiConsumedBy'],
  ['apiProvidedBy', 'providesApi'],
  ['hasPart', 'partOf'],
  ['parentOf', 'childOf'],
  ['hasMember', 'memberOf'],
  ['dependsOn', 'dependencyOf'],
];

export interface GraphQuestion {
  /** The refs of the entities where the graph starts. */
  rootEntityRefs: string[];
  /** How many steps the graph goes away from its start. Without it, as far as relations go. */
  maxDepth?: number;
  /** The kinds of entities that the graph has, in lower case. Without it, all. */
  selectedKinds?: string[];
  /** The relations that the graph follows. Without it, all. */
  selectedRelations?: string[];
}

/**
 * The refs of the entities that a graph with these settings has: it starts at the roots and
 * follows the relations, step by step. The graph page of Backstage does the same with requests
 * to the catalog. The unit tests and the browser tests use this to know what to expect.
 */
export function reachable(entities: Entity[], question: GraphQuestion): string[] {
  const byRef = new Map(entities.map((entity) => [stringifyEntityRef(entity), entity]));
  const kinds = question.selectedKinds?.map((kind) => kind.toLowerCase());
  const maxDepth = question.maxDepth ?? Number.POSITIVE_INFINITY;
  const found = new Set<string>();
  let step = question.rootEntityRefs.filter((ref) => byRef.has(ref));

  for (let depth = 0; step.length > 0; depth += 1) {
    step.forEach((ref) => found.add(ref));
    if (depth >= maxDepth) {
      break;
    }
    step = [
      ...new Set(
        step.flatMap((ref) =>
          (byRef.get(ref)?.relations ?? [])
            .filter(
              (relation) =>
                !question.selectedRelations || question.selectedRelations.includes(relation.type),
            )
            .map((relation) => relation.targetRef)
            .filter((targetRef) => {
              const target = byRef.get(targetRef);
              return (
                target !== undefined &&
                !found.has(targetRef) &&
                (!kinds || kinds.includes(target.kind.toLowerCase()))
              );
            }),
        ),
      ),
    ];
  }
  return [...found];
}

/** The names that the nodes of a graph show: the title of an entity, or its name. */
export function titlesOf(entities: Entity[], refs: string[]): string[] {
  const byRef = new Map(entities.map((entity) => [stringifyEntityRef(entity), entity]));
  return refs
    .map((ref) => byRef.get(ref))
    .filter((entity): entity is Entity => entity !== undefined)
    .map(
      (entity) =>
        entity.metadata.title ??
        (entity.spec?.profile as { displayName?: string } | undefined)?.displayName ??
        entity.metadata.name,
    );
}
