import { describe, expect, it } from 'vitest';
import { entities } from '../catalog/entities';
import { shopRenderer } from './shopRenderer';

const render = (entityRef: string, loading: boolean) =>
  shopRenderer.render({
    entityRef,
    loading,
    entity: loading
      ? undefined
      : entities.find((entity) => entityRef.endsWith(`/${entity.metadata.name}`)),
    context: {},
  }).snapshot;

describe('shopRenderer', () => {
  it('shows a component with its type and a team without the word Team', () => {
    expect(render('component:default/shop-api', false)).toEqual({
      primaryTitle: 'Shop API (service)',
      secondaryTitle: 'Products, carts and orders.',
    });
    expect(render('group:default/team-backend', false)).toEqual({
      primaryTitle: 'Backend',
      secondaryTitle: undefined,
    });
  });

  it('tells an entity that is loading from one that is missing', () => {
    expect(render('component:default/shop-api', true)).toEqual({ primaryTitle: 'shop-api …' });
    expect(render('user:default/ada', false)).toEqual({ primaryTitle: 'ada (unknown)' });
  });
});
