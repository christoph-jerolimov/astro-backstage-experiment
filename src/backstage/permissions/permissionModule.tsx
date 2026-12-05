import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { AuthorizeResult } from '@backstage/plugin-permission-common';
import { permissionApiRef, type PermissionApi } from '@backstage/plugin-permission-react';

/**
 * Replaces the permission API of the app. The API of Backstage asks the permission backend,
 * and a policy there decides. This one knows the names of the permissions of the viewer.
 */
export function createPermissionModule(allowed: string[]) {
  const permissionApi: PermissionApi = {
    authorize: async (request) => ({
      result: allowed.includes(request.permission.name)
        ? AuthorizeResult.ALLOW
        : AuthorizeResult.DENY,
    }),
  };

  return createFrontendModule({
    pluginId: 'app',
    extensions: [
      // The same name as the extension of the app plugin: `api:app/permission`.
      ApiBlueprint.make({
        name: 'permission',
        params: (defineParams) =>
          defineParams({
            api: permissionApiRef,
            deps: {},
            factory: () => permissionApi,
          }),
      }),
    ],
  });
}
