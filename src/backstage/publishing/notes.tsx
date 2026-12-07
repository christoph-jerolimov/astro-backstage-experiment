import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Text } from '@backstage/ui';
import { RiStickyNoteLine } from '@remixicon/react';

// A mistake: the plugin is a named export, and the package has no default export. An app
// can still import it by its name. The discovery does not find it.
export const notesPlugin = createFrontendPlugin({
  pluginId: 'notes',
  title: 'Notes',
  icon: <RiStickyNoteLine />,
  info: { packageJson: () => import('./packages/notes/package.json') },
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/notes',
        routeRef: createRouteRef(),
        title: 'Notes',
        loader: async () => (
          <Box p="4">
            <Text as="p">Shop API: ask Team Checkout before a release on Friday.</Text>
          </Box>
        ),
      },
    }),
  ],
});
