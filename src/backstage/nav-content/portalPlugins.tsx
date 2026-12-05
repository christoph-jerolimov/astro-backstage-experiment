import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  type IconElement,
} from '@backstage/frontend-plugin-api';
import { Box, Text } from '@backstage/ui';
import {
  RiBookOpenLine,
  RiHome2Line,
  RiSearchLine,
  RiSettings3Line,
  RiStackLine,
} from '@remixicon/react';

/** A plugin with one page. The ID of the page extension is `page:` and the ID of the plugin. */
function createPagePlugin(pluginId: string, title: string, icon: IconElement) {
  const path = pluginId === 'home' ? '/' : `/${pluginId}`;
  return createFrontendPlugin({
    pluginId,
    extensions: [
      PageBlueprint.make({
        params: {
          path,
          title,
          icon,
          routeRef: createRouteRef(),
          loader: async () => (
            <Box p="4">
              <Text as="p" role="status">
                This is the {title.toLowerCase()} page of the <code>{pluginId}</code> plugin.
              </Text>
            </Box>
          ),
        },
      }),
    ],
  });
}

/** The order of the plugins is the order in which an app without its own navigation lists them. */
export const portalPlugins = [
  createPagePlugin('settings', 'Settings', <RiSettings3Line />),
  createPagePlugin('search', 'Search', <RiSearchLine />),
  createPagePlugin('docs', 'Docs', <RiBookOpenLine />),
  createPagePlugin('home', 'Home', <RiHome2Line />),
  createPagePlugin('catalog', 'Catalog', <RiStackLine />),
];
