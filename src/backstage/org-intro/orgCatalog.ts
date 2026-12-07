import type { Entity } from '@backstage/catalog-model';
import { addRelations } from '../portal/addRelations';
import { parseCatalog } from '../portal/parseCatalog';
import { catalogFiles } from '../portal/portalCatalog';
import groups from './catalog/groups.yaml?raw';
import users from './catalog/users.yaml?raw';

/**
 * The files of the organization. A company rarely writes them by hand: a provider of the
 * catalog reads the groups and the people from the directory of the company.
 */
export const orgFiles = { groups, users };

/** The software of the shop, as in the other posts of the series. */
const softwareFiles = [
  catalogFiles.shopFrontend,
  catalogFiles.shopApi,
  catalogFiles.invoiceWorker,
  catalogFiles.shop,
];

/** The organization and the software that it owns, with the relations in both directions. */
export const orgEntities: Entity[] = addRelations(
  [...softwareFiles, groups, users].flatMap(parseCatalog),
);

const titleOf = (entity: Entity) => entity.metadata.title ?? entity.metadata.name;

/** The titles of the entities that have the relation to the entity with this ref. */
function related(entityRef: string, relation: string): string[] {
  return orgEntities
    .filter((entity) =>
      entity.relations?.some((r) => r.type === relation && r.targetRef === entityRef),
    )
    .map(titleOf);
}

/** The refs of a group and of all groups below it. */
export function groupsBelow(groupRef: string): string[] {
  const children = orgEntities
    .filter((entity) =>
      entity.relations?.some((r) => r.type === 'childOf' && r.targetRef === groupRef),
    )
    .map((entity) => `group:default/${entity.metadata.name}`);
  return [groupRef, ...children.flatMap(groupsBelow)];
}

/**
 * The members of a group: the people who are in the group itself, or with `aggregated` also
 * the people of all groups below it. The members card of the org plugin counts the same way.
 */
export function membersOf(groupRef: string, aggregated = false): string[] {
  const groupRefs = aggregated ? groupsBelow(groupRef) : [groupRef];
  return [...new Set(groupRefs.flatMap((ref) => related(ref, 'memberOf')))];
}

/** What a group owns: itself, or with `aggregated` also what the groups below it own. */
export function ownedBy(groupRef: string, aggregated = false): string[] {
  const groupRefs = aggregated ? groupsBelow(groupRef) : [groupRef];
  return [...new Set(groupRefs.flatMap((ref) => related(ref, 'ownedBy')))];
}
