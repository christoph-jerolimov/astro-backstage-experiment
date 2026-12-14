import { ApiBlueprint, coreApis, createFrontendModule } from '@backstage/frontend-plugin-api';
import type { MemoryStorage } from '../embedded/MemoryStorage';

/**
 * Replaces the storage API of the app. The default one writes to the `localStorage` of the
 * browser, this one keeps the values in memory.
 */
export function memoryStorageModule(storage: MemoryStorage) {
  return createFrontendModule({
    pluginId: 'app',
    extensions: [
      ApiBlueprint.make({
        // The name of the extension of the `app` plugin that this one replaces.
        name: 'storage',
        params: (defineParams) =>
          defineParams({ api: coreApis.storage, deps: {}, factory: () => storage }),
      }),
    ],
  });
}
