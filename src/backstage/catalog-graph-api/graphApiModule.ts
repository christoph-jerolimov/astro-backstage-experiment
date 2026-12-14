import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { catalogGraphApiRef } from '@backstage/plugin-catalog-graph';
import { createReviewGraphApi } from './graphApi';

/**
 * Replaces the catalog graph API. The module is for the `catalog-graph` plugin, so its
 * extension has the same ID as the one of the plugin and takes its place.
 */
export const graphApiModule = createFrontendModule({
  pluginId: 'catalog-graph',
  extensions: [
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: catalogGraphApiRef,
          deps: {},
          factory: () => createReviewGraphApi(),
        }),
    }),
  ],
});
