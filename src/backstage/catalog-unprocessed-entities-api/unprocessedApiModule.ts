import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { catalogUnprocessedEntitiesApiRef } from '@backstage/plugin-catalog-unprocessed-entities';
import { InMemoryUnprocessedEntitiesApi } from './InMemoryUnprocessedEntitiesApi';
import { createRecords } from './unprocessedRecords';

/**
 * Replaces the API of the unprocessed entities plugin. The app has no catalog backend, the
 * records come from memory. The page of the plugin and the page of the app share them.
 */
export const unprocessedApiModule = createFrontendModule({
  pluginId: 'catalog-unprocessed-entities',
  extensions: [
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: catalogUnprocessedEntitiesApiRef,
          deps: {},
          factory: () => new InMemoryUnprocessedEntitiesApi(createRecords()),
        }),
    }),
  ],
});
