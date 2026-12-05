import {
  ApiBlueprint,
  createFrontendModule,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  PluginHeaderActionBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiBarChartLine, RiHammerLine, RiPlayLine, RiStopLine } from '@remixicon/react';
import { useSyncExternalStore } from 'react';
import { buildsApiRef, createInMemoryBuildsApi, type Build } from './buildsApi';

function useBuilds(): Build[] {
  const buildsApi = useApi(buildsApiRef);
  return useSyncExternalStore(buildsApi.subscribe, buildsApi.getBuilds);
}

function BuildsPage() {
  const builds = useBuilds();
  return (
    <Box p="4">
      <Flex direction="column" gap="2" role="list" aria-label="Builds">
        {builds.map((build) => (
          <Text key={build.id} as="p" role="listitem">
            Build #{build.id} {build.status}
          </Text>
        ))}
      </Flex>
    </Box>
  );
}

function StatisticsPage() {
  const builds = useBuilds();
  const running = builds.filter((build) => build.status === 'running').length;
  return (
    <Box p="4">
      <Text as="p" variant="title-small" role="status">
        {running} of {builds.length} builds are running.
      </Text>
    </Box>
  );
}

function TriggerBuildAction() {
  const buildsApi = useApi(buildsApiRef);
  return (
    <Button size="small" variant="primary" iconStart={<RiPlayLine />} onPress={buildsApi.trigger}>
      Trigger build
    </Button>
  );
}

function CancelBuildsAction() {
  const buildsApi = useApi(buildsApiRef);
  const running = useBuilds().some((build) => build.status === 'running');
  return (
    <Button
      size="small"
      variant="secondary"
      iconStart={<RiStopLine />}
      isDisabled={!running}
      onPress={buildsApi.cancelRunning}
    >
      Cancel running builds
    </Button>
  );
}

const buildsApi = ApiBlueprint.make({
  params: (defineParams) =>
    defineParams({
      api: buildsApiRef,
      deps: {},
      factory: () => createInMemoryBuildsApi(),
    }),
});

const buildsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Builds',
    icon: <RiHammerLine />,
    routeRef: createRouteRef(),
    loader: async () => <BuildsPage />,
  },
});

const statisticsPage = PageBlueprint.make({
  name: 'statistics',
  params: {
    path: '/statistics',
    title: 'Statistics',
    icon: <RiBarChartLine />,
    routeRef: createRouteRef(),
    loader: async () => <StatisticsPage />,
  },
});

/**
 * An action in the header of all pages of the plugin. Like the content of a page it is loaded
 * lazily, and it can use the utility APIs of the app.
 */
const triggerBuildAction = PluginHeaderActionBlueprint.make({
  name: 'trigger',
  params: {
    loader: async () => <TriggerBuildAction />,
  },
});

export const buildsPlugin = createFrontendPlugin({
  pluginId: 'builds',
  extensions: [buildsApi, buildsPage, statisticsPage, triggerBuildAction],
});

/**
 * The plugin an action belongs to is the plugin that provides the extension. A module for the
 * builds plugin adds one more action to its pages, without a change to the plugin.
 */
export const cancelBuildsModule = createFrontendModule({
  pluginId: 'builds',
  extensions: [
    PluginHeaderActionBlueprint.make({
      name: 'cancel',
      params: {
        loader: async () => <CancelBuildsAction />,
      },
    }),
  ],
});
