import {
  createFrontendPlugin,
  createRouteRef,
  createSwappableComponent,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Link, Text } from '@backstage/ui';
import { RiBug2Line, RiFlaskLine, RiHourglassLine } from '@remixicon/react';
import { useState } from 'react';

export interface EmptyStateProps {
  message: string;
}

/**
 * A component of the plugin that apps can replace. The plugin renders `<EmptyState />` like
 * any other component, the loader provides the implementation for apps that don't replace it.
 */
export const EmptyState = createSwappableComponent<EmptyStateProps>({
  id: 'playground.empty-state',
  loader: () => (props) => <Text as="p">{props.message}</Text>,
});

function StartPage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <EmptyState message="There are no experiments yet." />
        <Link href="/nowhere">Open a page that does not exist</Link>
      </Flex>
    </Box>
  );
}

function SlowPage() {
  return (
    <Box p="4">
      <Text as="p" role="status">
        This page took a second to load.
      </Text>
    </Box>
  );
}

function BrokenPage() {
  const [broken, setBroken] = useState(false);
  if (broken) {
    throw new Error('The experiment exploded');
  }
  return (
    <Box p="4">
      <Button variant="secondary" onPress={() => setBroken(true)}>
        Throw an error
      </Button>
    </Box>
  );
}

const startPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Start',
    icon: <RiFlaskLine />,
    routeRef: createRouteRef(),
    loader: async () => <StartPage />,
  },
});

/** The app shows its `Progress` component until the loader of a page is done. */
const slowPage = PageBlueprint.make({
  name: 'slow',
  params: {
    path: '/slow',
    title: 'Slow',
    icon: <RiHourglassLine />,
    routeRef: createRouteRef(),
    loader: async () => {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return <SlowPage />;
    },
  },
});

/** The app shows its `ErrorDisplay` component in place of an extension that throws an error. */
const brokenPage = PageBlueprint.make({
  name: 'broken',
  params: {
    path: '/broken',
    title: 'Broken',
    icon: <RiBug2Line />,
    routeRef: createRouteRef(),
    loader: async () => <BrokenPage />,
  },
});

export const playgroundPlugin = createFrontendPlugin({
  pluginId: 'playground',
  extensions: [startPage, slowPage, brokenPage],
});
