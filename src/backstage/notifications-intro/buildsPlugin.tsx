import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { useSignal } from '@backstage/plugin-signals-react';
import { Box, Flex, Text } from '@backstage/ui';
import { RiHammerLine } from '@remixicon/react';
import { useEffect, useState } from 'react';

/** The message that the backend of this plugin sends on the channel `builds`. */
export type BuildSignal = {
  component: string;
  build: number;
  status: 'running' | 'passed' | 'failed';
};

function BuildsPage() {
  // The hook listens on the channel as long as the component is on the page. It returns the
  // last message, and whether the app has a signal API at all.
  const { lastSignal, isSignalsAvailable } = useSignal<BuildSignal>('builds');

  // A signal is not stored anywhere. The page keeps what it heard, one build per component.
  // A real page loads the builds from its backend first, and the signals keep them fresh.
  const [builds, setBuilds] = useState<BuildSignal[]>([]);
  useEffect(() => {
    if (lastSignal) {
      setBuilds((earlier) => [
        lastSignal,
        ...earlier.filter((build) => build.component !== lastSignal.component),
      ]);
    }
  }, [lastSignal]);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Text as="h1" variant="title-small">
          Builds since this page is open
        </Text>
        {!isSignalsAvailable && (
          <Text as="p" color="secondary">
            The app has no signals plugin. This page cannot hear about builds.
          </Text>
        )}
        {isSignalsAvailable && builds.length === 0 && (
          <Text as="p" color="secondary">
            No build yet.
          </Text>
        )}
        <Flex direction="column" gap="2" role="list" aria-label="Builds">
          {builds.map((build) => (
            <Text as="p" key={build.component} role="listitem">
              {build.component}: build {build.build}{' '}
              {build.status === 'running' ? 'is running' : build.status}
            </Text>
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}

const rootRouteRef = createRouteRef();

export default createFrontendPlugin({
  pluginId: 'builds',
  title: 'Builds',
  icon: <RiHammerLine />,
  routes: { root: rootRouteRef },
  extensions: [
    PageBlueprint.make({
      params: { path: '/builds', routeRef: rootRouteRef, loader: async () => <BuildsPage /> },
    }),
  ],
});
