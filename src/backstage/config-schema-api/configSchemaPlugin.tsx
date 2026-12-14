import { convertLegacyPageExtension, convertLegacyRouteRefs } from '@backstage/core-compat-api';
import { ApiBlueprint, createFrontendPlugin } from '@backstage/frontend-plugin-api';
import {
  configSchemaApiRef,
  ConfigSchemaPage,
  configSchemaPlugin as legacyPlugin,
} from '@backstage/plugin-config-schema';
import { RiFileList3Line } from '@remixicon/react';
import { schemaApi } from './schemaApi';

/**
 * The config schema plugin is written for the old frontend system. This is a plugin for the
 * new one with the same ID, around the page of the old plugin.
 */
export const configSchemaPlugin = createFrontendPlugin({
  pluginId: 'config-schema',
  // The page has no title and icon of its own, the navigation takes the ones of the plugin.
  title: 'Config schema',
  icon: <RiFileList3Line />,
  routes: convertLegacyRouteRefs(legacyPlugin.routes),
  extensions: [
    // In an old app the page gets its path from a `<Route>` of the app.
    convertLegacyPageExtension(ConfigSchemaPage, { path: '/config-schema' }),
    // The old plugin has no implementation of its API, the app must bring one. The ID of
    // the API starts with `plugin.config-schema`: it belongs to the plugin with this ID.
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({ api: configSchemaApiRef, deps: {}, factory: () => schemaApi }),
    }),
  ],
});
