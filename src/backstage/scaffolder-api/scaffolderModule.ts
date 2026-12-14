import { ApiBlueprint, coreApis, createFrontendModule } from '@backstage/frontend-plugin-api';
import { scaffolderApiRef } from '@backstage/plugin-scaffolder-react';
import { createActionsScaffolderApi } from './actionsScaffolderApi';
import { template } from './template';

/**
 * Replaces the scaffolder API of the scaffolder plugin. The API of the plugin sends requests
 * to the scaffolder backend, this one runs the template in the browser.
 */
export const scaffolderModule = createFrontendModule({
  pluginId: 'scaffolder',
  extensions: [
    // Without a name, like the extension of the scaffolder plugin. That makes it an override.
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: scaffolderApiRef,
          // The API writes the user into the task, as the backend does.
          deps: { identityApi: coreApis.identity },
          factory: ({ identityApi }) => createActionsScaffolderApi([template], identityApi),
        }),
    }),
  ],
});
