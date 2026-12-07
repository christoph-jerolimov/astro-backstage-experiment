import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Text } from '@backstage/ui';
import { RiPhoneLine } from '@remixicon/react';
import { parse } from 'yaml';

const onCallPlugin = createFrontendPlugin({
  pluginId: 'on-call',
  title: 'On call',
  icon: <RiPhoneLine />,
  info: {
    packageJson: () => import('./packages/on-call/package.json'),
    // A plugin that one organization writes for itself can have a manifest too: the
    // `catalog-info.yaml` of the package. The app reads the owner and the links from it.
    // With the Backstage CLI this line is `() => import('../catalog-info.yaml')`. This
    // blog has no loader for YAML files, so it parses the text.
    manifest: async () => parse((await import('./packages/on-call/catalog-info.yaml?raw')).default),
  },
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/on-call',
        routeRef: createRouteRef(),
        title: 'On call',
        loader: async () => (
          <Box p="4">
            <Text as="p">Team Checkout: Grace Hopper is on call.</Text>
          </Box>
        ),
      },
    }),
  ],
});

export default onCallPlugin;
