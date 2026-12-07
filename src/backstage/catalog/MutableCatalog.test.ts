import type { Entity } from '@backstage/catalog-model';
import { describe, expect, it } from 'vitest';
import { MutableCatalog } from './MutableCatalog';

const component = (name: string, owner: string): Entity => ({
  apiVersion: 'backstage.io/v1alpha1',
  kind: 'Component',
  metadata: { name, namespace: 'default' },
  spec: { type: 'service', lifecycle: 'production', owner },
});

const team: Entity = {
  apiVersion: 'backstage.io/v1alpha1',
  kind: 'Group',
  metadata: { name: 'team-a', namespace: 'default' },
  spec: { type: 'team', children: [] },
};

const names = async (catalog: MutableCatalog) =>
  (await catalog.api.getEntities({ filter: { kind: 'Component' } })).items.map(
    (entity) => entity.metadata.name,
  );

describe('MutableCatalog', () => {
  it('answers from the entities it starts with, with relations', async () => {
    const catalog = new MutableCatalog([team, component('shop', 'team-a')]);

    expect(await names(catalog)).toEqual(['shop']);
    const shop = await catalog.api.getEntityByRef('component:default/shop');
    expect(shop?.relations).toEqual([{ type: 'ownedBy', targetRef: 'group:default/team-a' }]);
  });

  it('has a new entity for the same client, and the relations of both sides', async () => {
    const catalog = new MutableCatalog([team, component('shop', 'team-a')]);
    const { api } = catalog;

    catalog.register([component('orders', 'team-a')]);

    expect(await names(catalog)).toEqual(['shop', 'orders']);
    expect(await api.getEntityByRef('component:default/orders')).toBeDefined();
    const owner = await api.getEntityByRef('group:default/team-a');
    expect(owner?.relations).toEqual([
      { type: 'ownerOf', targetRef: 'component:default/shop' },
      { type: 'ownerOf', targetRef: 'component:default/orders' },
    ]);
  });

  it('replaces an entity with the same kind and name', async () => {
    const catalog = new MutableCatalog([team, component('shop', 'team-a')]);

    catalog.register([
      { ...component('shop', 'team-a'), metadata: { name: 'shop', title: 'New' } },
    ]);

    const shops = (await catalog.api.getEntities({ filter: { kind: 'Component' } })).items;
    expect(shops.map((entity) => entity.metadata.title)).toEqual(['New']);
  });

  it('removes entities, and the relations of the others to them', async () => {
    const catalog = new MutableCatalog([
      team,
      component('shop', 'team-a'),
      component('orders', 'team-a'),
    ]);

    catalog.remove(['component:default/orders']);

    expect(await names(catalog)).toEqual(['shop']);
    const owner = await catalog.api.getEntityByRef('group:default/team-a');
    expect(owner?.relations).toEqual([{ type: 'ownerOf', targetRef: 'component:default/shop' }]);
  });
});
