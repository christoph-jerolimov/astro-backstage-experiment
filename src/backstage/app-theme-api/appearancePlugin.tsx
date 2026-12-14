import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { RiContrast2Line } from '@remixicon/react';
import { AppearancePage } from './AppearancePage';

const appearancePage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Appearance',
    icon: <RiContrast2Line />,
    routeRef: createRouteRef(),
    loader: async () => <AppearancePage />,
  },
});

export const appearancePlugin = createFrontendPlugin({
  pluginId: 'appearance',
  extensions: [appearancePage],
});
