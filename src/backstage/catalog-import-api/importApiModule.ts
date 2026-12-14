import { ApiBlueprint, coreApis, createFrontendModule } from '@backstage/frontend-plugin-api';
import { catalogImportApiRef } from '@backstage/plugin-catalog-import';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import type { CodeHost } from '../import-intro/codeHost';
import { FakeImportApi } from '../import-intro/fakeImportApi';

/**
 * Replaces the catalog import API with one for a code host in the browser. Like the client of
 * the plugin, it gets the catalog API and the config as dependencies.
 */
export function importApiModule(host: CodeHost) {
  return createFrontendModule({
    pluginId: 'catalog-import',
    extensions: [
      ApiBlueprint.make({
        params: (defineParams) =>
          defineParams({
            api: catalogImportApiRef,
            deps: { catalogApi: catalogApiRef, configApi: coreApis.config },
            factory: ({ catalogApi, configApi }) =>
              new FakeImportApi({
                host,
                catalogApi,
                appTitle: configApi.getString('app.title'),
              }),
          }),
      }),
    ],
  });
}
