import { InMemoryCatalogClient } from '@backstage/catalog-client/testUtils';
import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import { entities } from './entities';

/**
 * Replaces the catalog API of the catalog plugin. The API of the plugin sends requests to the
 * catalog backend, this one answers them from a list of entities in the browser.
 */
export const inMemoryCatalogModule = createFrontendModule({
  pluginId: 'catalog',
  extensions: [
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: catalogApiRef,
          deps: {},
          factory: () => new InMemoryCatalogClient({ entities }),
        }),
    }),
  ],
});
