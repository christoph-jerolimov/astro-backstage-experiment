import { parseEntityRef, stringifyEntityRef, type Entity } from '@backstage/catalog-model';

/**
 * The fields of `spec` that name other entities: the kind that a name without a kind has, the
 * relation that the entity gets, and the relation that the other entity gets back.
 */
const fields: Record<string, [kind: string | undefined, relation: string, back: string]> = {
  owner: ['Group', 'ownedBy', 'ownerOf'],
  system: ['System', 'partOf', 'hasPart'],
  domain: ['Domain', 'partOf', 'hasPart'],
  subcomponentOf: ['Component', 'partOf', 'hasPart'],
  // An entry of `dependsOn` always has its kind: `resource:orders-db`.
  dependsOn: [undefined, 'dependsOn', 'dependencyOf'],
  providesApis: ['API', 'providesApi', 'apiProvidedBy'],
  consumesApis: ['API', 'consumesApi', 'apiConsumedBy'],
  parent: ['Group', 'childOf', 'parentOf'],
  children: ['Group', 'parentOf', 'childOf'],
  members: ['User', 'hasMember', 'memberOf'],
  memberOf: ['Group', 'memberOf', 'hasMember'],
};

/**
 * Adds the relations to a list of entities, in both directions. The catalog backend does
 * this when it processes entities: a file only has `owner: team-web`, the catalog makes an
 * `ownedBy` relation for the component and an `ownerOf` relation for the group out of it.
 *
 * A relation to an entity that is not in the list is kept. The catalog does the same, and
 * the entity page shows a warning for it.
 */
export function addRelations(entities: Entity[]): Entity[] {
  const relations = new Map<string, Map<string, { type: string; targetRef: string }>>(
    entities.map((entity) => [stringifyEntityRef(entity), new Map()]),
  );
  const add = (sourceRef: string, type: string, targetRef: string) =>
    relations.get(sourceRef)?.set(`${type}:${targetRef}`, { type, targetRef });

  for (const entity of entities) {
    const selfRef = stringifyEntityRef(entity);
    for (const [field, [defaultKind, relation, back]] of Object.entries(fields)) {
      const value = entity.spec?.[field];
      const names = [value].flat().filter((name): name is string => typeof name === 'string');
      for (const name of names) {
        const targetRef = stringifyEntityRef(
          parseEntityRef(name, { defaultKind, defaultNamespace: entity.metadata.namespace }),
        );
        add(selfRef, relation, targetRef);
        add(targetRef, back, selfRef);
      }
    }
  }

  return entities.map((entity) => ({
    ...entity,
    relations: [...relations.get(stringifyEntityRef(entity))!.values()],
  }));
}
