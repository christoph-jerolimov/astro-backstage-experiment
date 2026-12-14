import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { RiCodeSSlashLine, RiNodeTree } from '@remixicon/react';

const queryPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Query',
    icon: <RiCodeSSlashLine />,
    routeRef: createRouteRef(),
    loader: () => import('./QueryPage').then((m) => <m.QueryPage />),
  },
});

const contextPage = PageBlueprint.make({
  name: 'context',
  params: {
    path: '/context',
    title: 'Context',
    icon: <RiNodeTree />,
    routeRef: createRouteRef(),
    loader: () => import('./ContextPage').then((m) => <m.ContextPage />),
  },
});

export const queriesPlugin = createFrontendPlugin({
  pluginId: 'queries',
  extensions: [queryPage, contextPage],
});
