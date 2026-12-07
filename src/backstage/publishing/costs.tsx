import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Text } from '@backstage/ui';
import { RiMoneyEuroCircleLine } from '@remixicon/react';

// This plugin has no `info`. The app knows its ID, and nothing about its package.
const costsPlugin = createFrontendPlugin({
  pluginId: 'costs',
  title: 'Costs',
  icon: <RiMoneyEuroCircleLine />,
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/costs',
        routeRef: createRouteRef(),
        title: 'Costs',
        loader: async () => (
          <Box p="4">
            <Text as="p">Shop API: 420 € per month.</Text>
          </Box>
        ),
      },
    }),
  ],
});

export default costsPlugin;
