import { createFetchApi, FetchMiddlewares } from '@backstage/core-app-api';
import { ApiBlueprint, coreApis, createFrontendModule } from '@backstage/frontend-plugin-api';

export interface BackendFetchOptions {
  /** Answers the requests, in the place of the network. */
  backend: typeof fetch;
  /** Whether the fetch API adds the token of the user, as the one of the app plugin does. */
  withToken: boolean;
}

/**
 * Replaces the fetch API of the app. It is built as the default one, of the same two
 * middlewares. Only the function at the end is another one: it does not go to the network.
 */
export function backendFetchModule({ backend, withToken }: BackendFetchOptions) {
  return createFrontendModule({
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
            factory: ({ config, identityApi, discoveryApi }) =>
              createFetchApi({
                baseImplementation: backend,
                middleware: [
                  // Makes `plugin://my-work/me` to the address of the backend of that plugin.
                  FetchMiddlewares.resolvePluginProtocol({ discoveryApi }),
                  // Adds `Authorization: Bearer <token>`, only to requests to the backend.
                  ...(withToken
                    ? [FetchMiddlewares.injectIdentityAuth({ identityApi, config })]
                    : []),
                ],
              }),
          }),
      }),
    ],
  });
}
