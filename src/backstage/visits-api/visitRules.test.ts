import type { IdentityApi } from '@backstage/frontend-plugin-api';
import { VisitsStorageApi } from '@backstage/plugin-home';
import { describe, expect, it } from 'vitest';
import { MemoryStorage } from '../embedded/MemoryStorage';
import { visitQueries } from './visitQueries';
import { earlierVisits, storageKey, visitRules } from './visitRules';

const identityApi = {
  getBackstageIdentity: async () => ({
    type: 'user',
    userEntityRef: 'user:default/guest',
    ownershipEntityRefs: [],
  }),
} as Partial<IdentityApi> as IdentityApi;

async function setup() {
  const storageApi = new MemoryStorage();
  await storageApi.set(storageKey, earlierVisits);
  const visitsApi = VisitsStorageApi.create({ storageApi, identityApi, ...visitRules });
  const names = async (query: string) =>
    (await visitsApi.list(visitQueries[query]())).map((visit) => visit.name);
  return { storageApi, visitsApi, names };
}

describe('the visits of the app', () => {
  it('finds the earlier visits in the storage, and answers the queries', async () => {
    const { names } = await setup();

    expect(await names('Recently visited')).toEqual(['Testing a service', 'Deploying a service']);
    expect(await names('Most visited')).toEqual(['Deploying a service', 'Testing a service']);
    expect(await names('Guides')).toEqual(['Deploying a service', 'Testing a service']);
    expect(await names('The top visit')).toEqual(['Deploying a service']);
  });

  it('counts a second visit of a page, and moves it to the top of the recent ones', async () => {
    const { visitsApi, names } = await setup();

    const visit = await visitsApi.save({
      visit: { name: 'Deploying a service', pathname: '/guides/deploying' },
    });

    expect(visit).toMatchObject({ id: 'visit-2', hits: 8 });
    expect(visit.timestamp).toBeGreaterThan(earlierVisits[0].timestamp);
    expect((await names('Recently visited'))[0]).toBe('Deploying a service');

    const other = await visitsApi.save({ visit: { name: 'settings', pathname: '/settings' } });
    expect(other.hits).toBe(1);
    expect(await names('Guides')).toEqual(['Deploying a service', 'Testing a service']);
    expect(await names('Recently visited')).toHaveLength(3);
  });

  it('names a guide, counts its steps as the guide, and skips the pages with the lists', async () => {
    const { storageApi, visitsApi } = await setup();

    const guide = await visitsApi.save({
      visit: { name: 'Blog', pathname: '/guides/deploying/step-2' },
    });
    expect(guide).toMatchObject({
      id: 'visit-2',
      name: 'Deploying a service',
      pathname: '/guides/deploying',
      hits: 8,
    });

    const skipped = await visitsApi.save({ visit: { name: 'Blog', pathname: '/home' } });
    expect(skipped).toMatchObject({ id: '', hits: 0 });
    expect(storageApi.snapshot(storageKey).value).toHaveLength(2);
  });
});
