import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { RiPlayLine } from '@remixicon/react';

const runnerPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Runner',
    icon: <RiPlayLine />,
    routeRef: createRouteRef(),
    loader: () => import('./RunnerPage').then((m) => <m.RunnerPage />),
  },
});

export const runnerPlugin = createFrontendPlugin({
  pluginId: 'runner',
  extensions: [runnerPage],
});
