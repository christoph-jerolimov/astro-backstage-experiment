import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useAppLocation,
} from '@backstage/frontend-plugin-api';
import { Box, Text } from '@backstage/ui';
import { RiBook2Line, RiCustomerService2Line, RiQuestionLine } from '@remixicon/react';
import type { JSX } from 'react';

function Page({ children }: { children: string }) {
  const { pathname } = useAppLocation();
  return (
    <Box p="4">
      <Text as="p" role="status">
        {children} This page is at <code>{pathname}</code>.
      </Text>
    </Box>
  );
}

/** A plugin with one page. It exports the route of the page with the name `root`. */
function pagePlugin(options: { pluginId: string; title: string; icon: JSX.Element; text: string }) {
  const rootRouteRef = createRouteRef();
  return createFrontendPlugin({
    pluginId: options.pluginId,
    routes: { root: rootRouteRef },
    extensions: [
      PageBlueprint.make({
        params: {
          path: `/${options.pluginId}`,
          title: options.title,
          icon: options.icon,
          routeRef: rootRouteRef,
          loader: async () => <Page>{options.text}</Page>,
        },
      }),
    ],
  });
}

export const supportPlugin = pagePlugin({
  pluginId: 'support',
  title: 'Support',
  icon: <RiQuestionLine />,
  text: 'The support team answers within a day.',
});

export const helpdeskPlugin = pagePlugin({
  pluginId: 'helpdesk',
  title: 'Help desk',
  icon: <RiCustomerService2Line />,
  text: 'The help desk is open from nine to five.',
});

export const handbookPlugin = pagePlugin({
  pluginId: 'handbook',
  title: 'Handbook',
  icon: <RiBook2Line />,
  text: 'The handbook explains how orders are shipped.',
});
