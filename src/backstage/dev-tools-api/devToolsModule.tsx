import {
  ApiBlueprint,
  createFrontendModule,
  SubPageBlueprint,
} from '@backstage/frontend-plugin-api';
import { ExternalDependenciesContent } from '@backstage/plugin-devtools';
import { devToolsApiRef } from './devToolsApi';
import { MemoryDevToolsApi } from './MemoryDevToolsApi';

/**
 * Takes the place of `api:devtools`, the extension of the plugin with the client for the
 * backend: an extension of a module wins over the one of the plugin with the same ID.
 */
const memoryDevToolsApi = ApiBlueprint.make({
  params: (defineParams) =>
    defineParams({ api: devToolsApiRef, deps: {}, factory: () => new MemoryDevToolsApi() }),
});

/**
 * A tab that the plugin has no extension for: its `ExternalDependenciesContent` calls
 * `getExternalDependencies`. In a module for `devtools`, a sub-page goes to the DevTools page.
 */
const externalDependenciesPage = SubPageBlueprint.make({
  name: 'external-dependencies',
  params: {
    path: 'external-dependencies',
    title: 'External Dependencies',
    loader: async () => {
      // The old page component, as the sub-pages of the plugin have it around their content.
      const { Content } = await import('@backstage/core-components');
      return (
        <Content>
          <ExternalDependenciesContent />
        </Content>
      );
    },
  },
});

export const devToolsModule = createFrontendModule({
  pluginId: 'devtools',
  extensions: [memoryDevToolsApi, externalDependenciesPage],
});
