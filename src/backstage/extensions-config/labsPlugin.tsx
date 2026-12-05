import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  SubPageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box } from '@backstage/ui';
import { RiFlaskLine } from '@remixicon/react';
import { CurrentPath } from '../sub-pages/settingsPlugin';

/** A page that is turned off until the config of an app names it. */
const labsPage = PageBlueprint.make({
  disabled: true,
  params: {
    path: '/labs',
    title: 'Labs',
    icon: <RiFlaskLine />,
    routeRef: createRouteRef(),
  },
});

const experimentsSubPage = SubPageBlueprint.make({
  name: 'experiments',
  params: {
    path: 'experiments',
    title: 'Experiments',
    loader: async () => (
      <Box p="4">
        <CurrentPath />
      </Box>
    ),
  },
});

export const labsPlugin = createFrontendPlugin({
  pluginId: 'labs',
  extensions: [labsPage, experimentsSubPage],
});
