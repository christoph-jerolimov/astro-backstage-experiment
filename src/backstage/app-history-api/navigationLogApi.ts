import { ApiBlueprint, coreApis, createApiRef } from '@backstage/frontend-plugin-api';
import { createNavigationLog, type NavigationLogApi } from './navigationLog';

export const navigationLogApiRef = createApiRef<NavigationLogApi>().with({
  id: 'navigation-log',
  pluginId: 'rooms',
});

/** A utility API gets the app history as a dependency, it has no hooks. */
export const navigationLogApi = ApiBlueprint.make({
  params: (defineParams) =>
    defineParams({
      api: navigationLogApiRef,
      deps: { appHistoryApi: coreApis.appHistory },
      factory: ({ appHistoryApi }) => createNavigationLog(appHistoryApi),
    }),
});
