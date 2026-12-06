import { RELATION_OWNED_BY, type Entity } from '@backstage/catalog-model';
import {
  AuthorizeResult,
  type ConditionalPolicyDecision,
  type PermissionCondition,
  type PermissionCriteria,
  type ResourcePermission,
} from '@backstage/plugin-permission-common';

const RESOURCE_TYPE = 'catalog-entity';

type Condition = PermissionCondition<typeof RESOURCE_TYPE>;
export type Conditions = PermissionCriteria<Condition>;

/**
 * Two of the rules that the catalog backend has for its entities, with their real names. A
 * rule is a question about one entity. The policy fills in the parameters.
 */
const rules: {
  [name: string]: {
    applies(entity: Entity, params: Record<string, string[]>): boolean;
    describe(params: Record<string, string[]>): string;
  };
} = {
  IS_ENTITY_OWNER: {
    applies: (entity, { claims }) =>
      (entity.relations ?? []).some(
        (relation) => relation.type === RELATION_OWNED_BY && claims.includes(relation.targetRef),
      ),
    describe: ({ claims }) => `the owner is one of ${claims.join(', ')}`,
  },
  IS_ENTITY_KIND: {
    applies: (entity, { kinds }) =>
      kinds.some((kind) => kind.toLowerCase() === entity.kind.toLowerCase()),
    describe: ({ kinds }) => `the kind is one of ${kinds.join(', ')}`,
  },
};

/** The conditions of the catalog, as `@backstage/plugin-catalog-backend/alpha` exports them. */
export const catalogConditions = {
  isEntityOwner: (params: { claims: string[] }): Condition => ({
    resourceType: RESOURCE_TYPE,
    rule: 'IS_ENTITY_OWNER',
    params,
  }),
  isEntityKind: (params: { kinds: string[] }): Condition => ({
    resourceType: RESOURCE_TYPE,
    rule: 'IS_ENTITY_KIND',
    params,
  }),
};

/** A decision that is not yes or no, but "yes, for the entities that meet these conditions". */
export function createCatalogConditionalDecision(
  _permission: ResourcePermission<typeof RESOURCE_TYPE>,
  conditions: Conditions,
): ConditionalPolicyDecision {
  return {
    result: AuthorizeResult.CONDITIONAL,
    pluginId: 'catalog',
    resourceType: RESOURCE_TYPE,
    conditions,
  };
}

/** Whether an entity meets the conditions. The catalog backend answers this, not the policy. */
export function meets(
  entity: Entity,
  conditions: PermissionCriteria<PermissionCondition>,
): boolean {
  if ('anyOf' in conditions) return conditions.anyOf.some((one) => meets(entity, one));
  if ('allOf' in conditions) return conditions.allOf.every((one) => meets(entity, one));
  if ('not' in conditions) return !meets(entity, conditions.not);
  const rule = rules[conditions.rule];
  if (!rule) throw new Error(`The catalog has no rule ${conditions.rule}`);
  return rule.applies(entity, conditions.params as Record<string, string[]>);
}

/** The conditions as a sentence, for the list of decisions next to the app. */
export function describeConditions(conditions: PermissionCriteria<PermissionCondition>): string {
  const group = (all: PermissionCriteria<PermissionCondition>[], word: string) =>
    all.map((one) => describeConditions(one)).join(` ${word} `);
  if ('anyOf' in conditions) return group(conditions.anyOf, 'or');
  if ('allOf' in conditions) return group(conditions.allOf, 'and');
  if ('not' in conditions) return `not (${describeConditions(conditions.not)})`;
  const rule = rules[conditions.rule];
  return rule ? rule.describe(conditions.params as Record<string, string[]>) : conditions.rule;
}
