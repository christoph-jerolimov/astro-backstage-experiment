import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { notificationsApiRef } from '@backstage/plugin-notifications';
import { createInbox } from './inbox';

/**
 * Takes the place of `api:notifications`, the extension of the notifications plugin with
 * the client for the notifications backend.
 */
export const notificationsModule = createFrontendModule({
  pluginId: 'notifications',
  extensions: [
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({ api: notificationsApiRef, deps: {}, factory: () => createInbox() }),
    }),
  ],
});
