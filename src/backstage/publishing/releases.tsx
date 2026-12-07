import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Text } from '@backstage/ui';
import { RiRocketLine } from '@remixicon/react';

const releasesPlugin = createFrontendPlugin({
  pluginId: 'releases',
  title: 'Releases',
  icon: <RiRocketLine />,
  // The app reads the name, the version, the description and the links of the package
  // from this file. In a real package the path is '../package.json'.
  info: { packageJson: () => import('./packages/releases/package.json') },
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/releases',
        routeRef: createRouteRef(),
        title: 'Releases',
        loader: async () => (
          <Box p="4">
            <Text as="p">Shop API, version 42, by Grace Hopper.</Text>
          </Box>
        ),
      },
    }),
  ],
});

// The plugin is the default export of the package. The discovery of an app takes it.
export default releasesPlugin;
