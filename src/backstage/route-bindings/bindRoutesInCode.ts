import { createApp } from '@backstage/frontend-defaults';
import { ordersPlugin } from './ordersPlugin';
import { supportPlugin } from './targetPlugins';

/** The binding of the config, in the code of an app. TypeScript checks the names. */
export const app = createApp({
  features: [ordersPlugin, supportPlugin],
  bindRoutes({ bind }) {
    bind(ordersPlugin.externalRoutes, {
      help: supportPlugin.routes.root,
    });
  },
});
