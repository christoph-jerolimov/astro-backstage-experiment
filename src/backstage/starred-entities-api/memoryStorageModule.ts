import { ApiBlueprint, coreApis, createFrontendModule } from '@backstage/frontend-plugin-api';
import { MemoryStorage } from '../embedded/MemoryStorage';

/** Where the starred entities API of the catalog plugin keeps its list in the storage. */
export const STARRED_BUCKET = 'starredEntities';
export const STARRED_KEY = 'entityRefs';

/** A storage in memory that has starred entities already, as the storage of a user has. */
export function createStarredStorage(entityRefs: string[]): MemoryStorage {
  const storage = new MemoryStorage();
  storage.forBucket(STARRED_BUCKET).set(STARRED_KEY, entityRefs);
  return storage;
}

/**
 * Replaces the storage API of the app. The default one writes to the `localStorage` of the
 * browser, where the stars of this app would be the stars of every app on this site.
 */
export const memoryStorageModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    ApiBlueprint.make({
      name: 'storage',
      params: (defineParams) =>
        defineParams({
          api: coreApis.storage,
          deps: {},
          factory: () => createStarredStorage(['component:default/shop-api']),
        }),
    }),
  ],
});
