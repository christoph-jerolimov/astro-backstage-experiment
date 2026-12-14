import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import {
  KubernetesAuthProviders,
  kubernetesAuthProvidersApiRef,
} from '@backstage/plugin-kubernetes-react';
import { MemoryAuth } from './memoryAuth';

/**
 * A module for the Kubernetes plugin that replaces its auth providers API. The extension
 * needs the name of the one of the plugin, to have the same ID.
 *
 * The plugin passes the auth APIs of the app. In an app with a backend, a factory gets
 * them with `deps`, like `{ googleAuthApi: googleAuthApiRef }`.
 */
export function authProvidersModule(options: { withKeycloak: boolean }) {
  return createFrontendModule({
    pluginId: 'kubernetes',
    extensions: [
      ApiBlueprint.make({
        name: 'auth-providers',
        params: (defineParams) =>
          defineParams({
            api: kubernetesAuthProvidersApiRef,
            deps: {},
            factory: () =>
              new KubernetesAuthProviders({
                googleAuthApi: new MemoryAuth('Google'),
                microsoftAuthApi: new MemoryAuth('Microsoft'),
                // The key is the `oidcTokenProvider` of a cluster.
                oidcProviders: {
                  okta: new MemoryAuth('Okta'),
                  ...(options.withKeycloak && { keycloak: new MemoryAuth('Keycloak') }),
                },
              }),
          }),
      }),
    ],
  });
}
