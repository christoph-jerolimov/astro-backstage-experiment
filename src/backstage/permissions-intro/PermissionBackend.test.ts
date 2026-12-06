import {
  catalogEntityCreatePermission,
  catalogEntityDeletePermission,
} from '@backstage/plugin-catalog-common/alpha';
import { AuthorizeResult } from '@backstage/plugin-permission-common';
import { taskCreatePermission } from '@backstage/plugin-scaffolder-common/alpha';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { portalEntities } from '../portal/portalCatalog';
import { catalogConditions, describeConditions, meets } from './catalogConditions';
import { PermissionBackend } from './PermissionBackend';
import {
  AllowAllPolicy,
  OwnersChangePolicy,
  OwnersReadPolicy,
  TeamCreatesPolicy,
} from './policies';

const ada = {
  type: 'user' as const,
  userEntityRef: 'user:default/ada',
  ownershipEntityRefs: ['user:default/ada', 'group:default/team-web'],
};
const grace = {
  type: 'user' as const,
  userEntityRef: 'user:default/grace',
  ownershipEntityRefs: ['user:default/grace', 'group:default/team-backend'],
};

const entity = (name: string) => portalEntities.find((one) => one.metadata.name === name)!;
const names = (entities: { metadata: { name: string } }[]) =>
  entities.map((one) => one.metadata.name).sort();

describe('the conditions of the catalog', () => {
  const ownedByWeb = catalogConditions.isEntityOwner({ claims: ada.ownershipEntityRefs });
  const isGroup = catalogConditions.isEntityKind({ kinds: ['Group'] });

  it('asks for the owner of an entity', () => {
    expect(meets(entity('shop-frontend'), ownedByWeb)).toBe(true);
    expect(meets(entity('shop-api'), ownedByWeb)).toBe(false);
  });

  it('asks for the kind of an entity, in any case', () => {
    expect(meets(entity('team-web'), isGroup)).toBe(true);
    expect(meets(entity('team-web'), catalogConditions.isEntityKind({ kinds: ['group'] }))).toBe(
      true,
    );
    expect(meets(entity('shop-api'), isGroup)).toBe(false);
  });

  it('combines conditions with anyOf, allOf and not', () => {
    expect(meets(entity('team-web'), { anyOf: [isGroup, ownedByWeb] })).toBe(true);
    expect(meets(entity('team-web'), { allOf: [isGroup, ownedByWeb] })).toBe(false);
    expect(meets(entity('shop-api'), { not: ownedByWeb })).toBe(true);
  });

  it('describes conditions as a sentence', () => {
    expect(describeConditions({ anyOf: [isGroup, { not: ownedByWeb }] })).toBe(
      'the kind is one of Group or not (the owner is one of user:default/ada, group:default/team-web)',
    );
  });
});

describe('PermissionBackend', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  const components = async (backend: PermissionBackend) =>
    names((await backend.catalogApi.getEntities({ filter: { kind: 'Component' } })).items);
  const mayDelete = async (backend: PermissionBackend, name: string) =>
    (
      await backend.permissionApi.authorize({
        permission: catalogEntityDeletePermission,
        resourceRef: `component:default/${name}`,
      })
    ).result;

  it('allows everything with the policy of a new app', async () => {
    const backend = new PermissionBackend(new AllowAllPolicy(), portalEntities);
    backend.signIn(ada);

    expect(await components(backend)).toEqual(['invoice-worker', 'shop-api', 'shop-frontend']);
    expect(await mayDelete(backend, 'shop-api')).toBe(AuthorizeResult.ALLOW);
    expect(backend.getDecided()).toEqual([
      { permission: 'catalog.entity.read', result: 'allow' },
      {
        permission: 'catalog.entity.delete',
        resourceRef: 'component:default/shop-api',
        result: 'allow',
      },
    ]);
  });

  it('answers a question about one entity with yes or no, never with a condition', async () => {
    const backend = new PermissionBackend(new OwnersChangePolicy(), portalEntities);
    backend.signIn(ada);

    expect(await mayDelete(backend, 'shop-frontend')).toBe(AuthorizeResult.ALLOW);
    expect(await mayDelete(backend, 'shop-api')).toBe(AuthorizeResult.DENY);
    // Everybody reads everything with this policy.
    expect(await components(backend)).toHaveLength(3);
  });

  it('leaves out of the catalog what the user may not read', async () => {
    const backend = new PermissionBackend(new OwnersReadPolicy(), portalEntities);
    backend.signIn(ada);

    expect(await components(backend)).toEqual(['shop-frontend']);
    const { items } = await backend.catalogApi.getEntities();
    expect(names(items)).toEqual([
      'ada',
      'grace',
      'linus',
      'new-service',
      'shop',
      'shop-frontend',
      'team-backend',
      'team-web',
    ]);
    expect(backend.getDecided()).toEqual([
      {
        permission: 'catalog.entity.read',
        result: 'conditional',
        conditions:
          'the kind is one of Group, User, System, Template or ' +
          'the owner is one of user:default/ada, group:default/team-web',
      },
    ]);

    backend.signIn(grace);
    expect(await components(backend)).toEqual(['invoice-worker', 'shop-api']);
  });

  it('decides by the team of the user', async () => {
    const backend = new PermissionBackend(new TeamCreatesPolicy(), portalEntities);
    const may = async () =>
      Promise.all(
        [catalogEntityCreatePermission, taskCreatePermission].map(
          async (permission) => (await backend.permissionApi.authorize({ permission })).result,
        ),
      );

    backend.signIn(ada);
    expect(await may()).toEqual([AuthorizeResult.DENY, AuthorizeResult.DENY]);
    expect(await mayDelete(backend, 'shop-api')).toBe(AuthorizeResult.ALLOW);

    backend.signIn(grace);
    expect(await may()).toEqual([AuthorizeResult.ALLOW, AuthorizeResult.ALLOW]);
  });

  it('checks the permission again when an entity is removed', async () => {
    const backend = new PermissionBackend(new OwnersChangePolicy(), portalEntities);
    backend.signIn(ada);
    const uid = (name: string) => `component:default/${name}`;

    await expect(backend.catalogApi.removeEntityByUid(uid('shop-api'))).rejects.toThrow(
      'Unauthorized',
    );
    expect(await components(backend)).toHaveLength(3);

    await backend.catalogApi.removeEntityByUid(uid('shop-frontend'));
    expect(await components(backend)).toEqual(['invoice-worker', 'shop-api']);

    // A new session reads the catalog again, the entity of the test above is back.
    backend.signIn(ada);
    expect(await components(backend)).toHaveLength(3);
  });

  it('streams entities, and has no locations', async () => {
    const backend = new PermissionBackend(new OwnersReadPolicy(), portalEntities);
    backend.signIn(ada);

    const streamed = [];
    for await (const page of backend.catalogApi.streamEntities({ filter: { kind: 'Template' } })) {
      streamed.push(...page);
    }
    expect(names(streamed)).toEqual(['new-service']);
    expect(await backend.catalogApi.getLocationByRef('url:https://example.com')).toBeUndefined();
  });

  it('lists a decision once, and tells the listeners when the questions stopped', async () => {
    const backend = new PermissionBackend(new OwnersChangePolicy(), portalEntities);
    backend.signIn(ada);
    vi.runAllTimers();
    const listener = vi.fn();
    backend.subscribe(listener);

    await mayDelete(backend, 'shop-api');
    await mayDelete(backend, 'shop-api');
    await mayDelete(backend, 'shop-frontend');
    expect(listener).not.toHaveBeenCalled();

    vi.runAllTimers();
    expect(listener).toHaveBeenCalledTimes(1);
    expect(backend.getDecided().map((entry) => `${entry.resourceRef} ${entry.result}`)).toEqual([
      'component:default/shop-api deny',
      'component:default/shop-frontend allow',
    ]);

    // A sign-in starts a new list.
    backend.signIn(grace);
    expect(backend.getDecided()).toEqual([]);
  });
});
