import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { statusApiRef, type StatusApi } from './statusPlugin';

/**
 * Replaces the implementation of an API of the plugin. The module is for the plugin, and the
 * extension has the kind and the name of the original: both have the ID `api:status`. The
 * page of the plugin asks for the API by its ref, and gets this one.
 */
export const apiModule = createFrontendModule({
  pluginId: 'status',
  extensions: [
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: statusApiRef,
          deps: {},
          factory: (): StatusApi => ({
            // A real one would ask the monitoring of the company.
            getServices: () => [
              { name: 'shop-api', state: 'up' },
              { name: 'shop-frontend', state: 'up' },
              { name: 'invoice-worker', state: 'slow' },
              { name: 'orders-db', state: 'up' },
            ],
          }),
        }),
    }),
  ],
});
