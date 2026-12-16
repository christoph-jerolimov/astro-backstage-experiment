import { ApiBlueprint, coreApis, createFrontendModule } from '@backstage/frontend-plugin-api';
import { VisitsStorageApi, visitsApiRef } from '@backstage/plugin-home';
import { MemoryStorage } from '../embedded/MemoryStorage';
import { earlierVisits, storageKey, visitRules } from './visitRules';

// The visit listener of the home plugin reads `global.document`. Bundlers for Backstage apps
// provide `global`, the bundler of this blog does not.
(globalThis as { global?: unknown }).global ??= globalThis;

/**
 * The storage API of the app, in memory. The default one writes to the `localStorage` of
 * the browser, where the visits would still be on the next day.
 */
const memoryStorageModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    ApiBlueprint.make({
      name: 'storage',
      params: (defineParams) =>
        defineParams({
          api: coreApis.storage,
          deps: {},
          factory: () => {
            const storage = new MemoryStorage();
            // The visits of a user are one value of the storage, a list.
            storage.set(storageKey, earlierVisits);
            return storage;
          },
        }),
    }),
  ],
});

/**
 * The visits API. The home plugin has the extension `api:home/visits`, which is off by
 * default and has no options. This one has the same ID and takes its place.
 */
const visitsModule = createFrontendModule({
  pluginId: 'home',
  extensions: [
    ApiBlueprint.make({
      name: 'visits',
      params: (defineParams) =>
        defineParams({
          api: visitsApiRef,
          deps: { storageApi: coreApis.storage, identityApi: coreApis.identity },
          factory: ({ storageApi, identityApi }) =>
            // `limit` is how many visits the API keeps, the oldest ones go first.
            VisitsStorageApi.create({ storageApi, identityApi, limit: 20, ...visitRules }),
        }),
    }),
  ],
});

export const visitsModules = [memoryStorageModule, visitsModule];
