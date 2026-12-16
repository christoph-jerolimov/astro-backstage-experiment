import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Text } from '@backstage/ui';
import { RiToolsLine } from '@remixicon/react';
import { useSyncExternalStore } from 'react';
import { buildsApiRef } from '../header-actions/buildsApi';
import { describeActions, listActions } from './listActions';

/** The plugin of the builds, the plugin of this page, and the plugin of the app itself. */
const pluginIds = ['builds', 'actions', 'app'];

function ActionsPage() {
  // The API is complete when the app starts, a component reads it while it renders.
  const headerActionsApi = useApi(coreApis.internal.pluginHeaderActions);
  const buildsApi = useApi(buildsApiRef);
  const builds = useSyncExternalStore(buildsApi.subscribe, buildsApi.getBuilds);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        {listActions(headerActionsApi, pluginIds).map((plugin) => (
          <Flex
            key={plugin.pluginId}
            align="center"
            gap="2"
            role="group"
            aria-label={`Actions of ${plugin.pluginId}`}
            style={{ minHeight: '2rem' }}
          >
            <Text as="p">
              <code>{describeActions(plugin)}</code>
            </Text>
            {/* The actions are React elements with a key, ready to render. */}
            {plugin.actions}
          </Flex>
        ))}
        <Text as="p" role="status">
          The builds plugin has {builds.length} builds.
        </Text>
      </Flex>
    </Box>
  );
}

const actionsPage = PageBlueprint.make({
  params: {
    path: '/actions',
    title: 'Actions',
    icon: <RiToolsLine />,
    routeRef: createRouteRef(),
    loader: async () => <ActionsPage />,
  },
});

export const actionsPlugin = createFrontendPlugin({
  pluginId: 'actions',
  extensions: [actionsPage],
});
