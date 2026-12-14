import { ApiBlueprint, coreApis, createFrontendModule } from '@backstage/frontend-plugin-api';
import { MemoryFeatureFlags } from './MemoryFeatureFlags';

/**
 * Replaces the feature flags API of the app. The extension has the name of the one that the
 * `app` plugin provides, `api:app/feature-flags`, and a module for that plugin wins.
 */
const memoryFeatureFlagsApi = ApiBlueprint.make({
  name: 'feature-flags',
  params: (defineParams) =>
    defineParams({
      api: coreApis.featureFlags,
      deps: {},
      // The app calls `registerFlag` for the flags of all plugins, right after the factory.
      factory: () => new MemoryFeatureFlags(),
    }),
});

export const memoryFlagsModule = createFrontendModule({
  pluginId: 'app',
  extensions: [memoryFeatureFlagsApi],
});
