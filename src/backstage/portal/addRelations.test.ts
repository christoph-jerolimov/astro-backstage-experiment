import type { Entity } from '@backstage/catalog-model';
import { describe, expect, it } from 'vitest';
import { addRelations } from './addRelations';
import { parseCatalog } from './parseCatalog';

function entity(kind: string, name: string, spec: Entity['spec'] = {}): Entity {
  return {
    apiVersion: 'backstage.io/v1alpha1',
    kind,
    metadata: { namespace: 'default', name },
    spec,
  };
}

function relationsOf(entities: Entity[], kind: string, name: string) {
  const found = entities.find((other) => other.kind === kind && other.metadata.name === name);
  return found?.relations?.map(({ type, targetRef }) => `${type} ${targetRef}`);
}

describe('addRelations', () => {
  it('adds a relation in both directions', () => {
    const result = addRelations([
      entity('Component', 'shop', { owner: 'team-web' }),
      entity('Group', 'team-web'),
    ]);

    expect(relationsOf(result, 'Component', 'shop')).toEqual(['ownedBy group:default/team-web']);
    expect(relationsOf(result, 'Group', 'team-web')).toEqual(['ownerOf component:default/shop']);
  });

  it('takes the kind from the name, or the kind that the field has', () => {
    const result = addRelations([
      entity('Component', 'shop', {
        owner: 'user:ada',
        system: 'store',
        providesApis: ['orders'],
        dependsOn: ['resource:db', 'component:worker'],
      }),
    ]);

    expect(relationsOf(result, 'Component', 'shop')).toEqual([
      'ownedBy user:default/ada',
      'partOf system:default/store',
      'dependsOn resource:default/db',
      'dependsOn component:default/worker',
      'providesApi api:default/orders',
    ]);
  });

  it('has a relation only once when both entities name each other', () => {
    const result = addRelations([
      entity('Group', 'team-web', { members: ['ada'] }),
      entity('User', 'ada', { memberOf: ['team-web'] }),
    ]);

    expect(relationsOf(result, 'Group', 'team-web')).toEqual(['hasMember user:default/ada']);
    expect(relationsOf(result, 'User', 'ada')).toEqual(['memberOf group:default/team-web']);
  });

  it('keeps a relation to an entity that is not in the list', () => {
    const result = addRelations([entity('Component', 'shop', { owner: 'nobody' })]);

    expect(relationsOf(result, 'Component', 'shop')).toEqual(['ownedBy group:default/nobody']);
  });

  it('replaces relations that an entity already has', () => {
    const result = addRelations([
      { ...entity('Component', 'shop'), relations: [{ type: 'ownedBy', targetRef: 'group:a/b' }] },
    ]);

    expect(result[0].relations).toEqual([]);
  });
});

describe('parseCatalog', () => {
  it('reads all entities of a file and fills in the namespace', () => {
    const entities = parseCatalog(`
apiVersion: backstage.io/v1alpha1
kind: Component
metadata:
  name: shop
spec:
  type: website
---
apiVersion: backstage.io/v1alpha1
kind: Group
metadata:
  name: team-web
  namespace: teams
`);

    expect(
      entities.map(
        (entity) => `${entity.kind}:${entity.metadata.namespace}/${entity.metadata.name}`,
      ),
    ).toEqual(['Component:default/shop', 'Group:teams/team-web']);
    expect(entities[0].spec).toEqual({ type: 'website' });
  });

  it('ignores an empty document', () => {
    expect(parseCatalog('')).toEqual([]);
    expect(parseCatalog('---\n---\n')).toEqual([]);
  });

  it.each([
    ['kind: [', /./],
    ['- a list', /Entity 1 must be an object/],
    ['kind: Component', /Entity 1 needs a text for apiVersion/],
    ['apiVersion: v1', /Entity 1 needs a text for kind/],
    ['apiVersion: v1\nkind: Component', /Entity 1 needs a metadata.name/],
    [
      'apiVersion: v1\nkind: Component\nmetadata:\n  name: my shop',
      /Entity 1 needs a metadata.name/,
    ],
  ])('throws for %j', (text, message) => {
    expect(() => parseCatalog(text)).toThrow(message);
  });
});
