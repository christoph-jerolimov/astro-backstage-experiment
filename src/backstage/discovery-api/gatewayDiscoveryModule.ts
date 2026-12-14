import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { coreApis } from '@backstage/frontend-plugin-api';
import { GatewayDiscovery } from './gatewayDiscovery';

/**
 * Replaces the discovery API of the app. The extension has the name of the one that the
 * `app` plugin brings, `api:app/discovery`, so it takes its place.
 */
export const gatewayDiscoveryModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    ApiBlueprint.make({
      name: 'discovery',
      params: (defineParams) =>
        defineParams({
          api: coreApis.discovery,
          deps: {},
          factory: () => new GatewayDiscovery('https://gateway.example.com/'),
        }),
    }),
  ],
});
