import { createFetchApi, FetchMiddlewares } from '@backstage/core-app-api';
import {
  ApiBlueprint,
  coreApis,
  createFrontendModule,
  type ConfigApi,
  type DiscoveryApi,
  type FetchApi,
  type IdentityApi,
} from '@backstage/frontend-plugin-api';
import { memoryNetwork } from './memoryNetwork';

/**
 * A fetch API with the two middlewares of the default one. Only the function at the end is
 * another one: the default is the `fetch` of the browser, this one doesn't use the network.
 */
export function createMemoryFetchApi(deps: {
  config: ConfigApi;
  identityApi: IdentityApi;
  discoveryApi: DiscoveryApi;
}): FetchApi {
  return createFetchApi({
    baseImplementation: memoryNetwork,
    // The first middleware gets the request first.
    middleware: [
      // Asks the discovery API for the address of `plugin://<plugin ID>/`.
      FetchMiddlewares.resolvePluginProtocol({ discoveryApi: deps.discoveryApi }),
      // Adds `Authorization: Bearer <token>`. With the config it does so for the addresses
      // of the backend: `backend.baseUrl`, and the targets of `discovery.endpoints`.
      FetchMiddlewares.injectIdentityAuth({ identityApi: deps.identityApi, config: deps.config }),
    ],
  });
}

/** Replaces `api:app/fetch`, the fetch API that the `app` plugin provides. */
export const memoryFetchModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    ApiBlueprint.make({
      name: 'fetch',
      params: (defineParams) =>
        defineParams({
          api: coreApis.fetch,
          deps: {
            config: coreApis.config,
            identityApi: coreApis.identity,
            discoveryApi: coreApis.discovery,
          },
          factory: createMemoryFetchApi,
        }),
    }),
  ],
});
