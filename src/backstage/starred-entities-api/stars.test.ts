import { DefaultStarredEntitiesApi } from '@backstage/plugin-catalog';
import { MockStarredEntitiesApi } from '@backstage/plugin-catalog-react';
import { describe, expect, it } from 'vitest';
import { createStarredStorage, STARRED_BUCKET, STARRED_KEY } from './memoryStorageModule';
import { readStarred, removeAllStars } from './stars';

describe('the starred entities', () => {
  it('are read from the first value of the observable, and removed one by one', async () => {
    const api = new MockStarredEntitiesApi();
    expect(await readStarred(api)).toEqual(new Set());

    await api.toggleStarred('component:default/shop-api');
    await api.toggleStarred('group:default/team-web');
    expect(await readStarred(api)).toEqual(
      new Set(['component:default/shop-api', 'group:default/team-web']),
    );

    await removeAllStars(api);
    expect(await readStarred(api)).toEqual(new Set());
  });

  it('are a list of refs in the storage API, for the default implementation', async () => {
    const storageApi = createStarredStorage(['component:default/shop-api']);
    const bucket = storageApi.forBucket(STARRED_BUCKET);
    const api = new DefaultStarredEntitiesApi({ storageApi });
    expect(await readStarred(api)).toEqual(new Set(['component:default/shop-api']));

    await api.toggleStarred('group:default/team-web');
    expect(bucket.snapshot(STARRED_KEY).value).toEqual([
      'component:default/shop-api',
      'group:default/team-web',
    ]);

    // A change of the storage reaches the API.
    await bucket.set(STARRED_KEY, ['component:default/invoice-worker']);
    expect(await readStarred(api)).toEqual(new Set(['component:default/invoice-worker']));

    await removeAllStars(api);
    expect(bucket.snapshot(STARRED_KEY).value).toEqual([]);
  });
});
