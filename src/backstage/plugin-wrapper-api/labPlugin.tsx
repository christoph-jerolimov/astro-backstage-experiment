import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Switch, Text } from '@backstage/ui';
import { RiFlaskLine } from '@remixicon/react';
import { useState } from 'react';
import { CounterPanel } from './counterPlugin';
import { describeWrappers } from './describeWrappers';

/** The plugin with the wrapper, the plugin of this page, and the plugin of the app itself. */
const pluginIds = ['counter', 'lab', 'app'];

function LabPage() {
  const pluginWrapperApi = useApi(coreApis.internal.pluginWrapper);
  const [wrapped, setWrapped] = useState(false);

  // The page belongs to the lab plugin, the app doesn't wrap it for the counter plugin. The
  // page does what an `ExtensionBoundary` does for an extension of the counter plugin.
  const CounterWrapper = pluginWrapperApi.getPluginWrapper('counter');

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="1" role="list" aria-label="Plugin wrappers">
          {describeWrappers(pluginWrapperApi, pluginIds).map((line) => (
            <Text key={line} as="p" role="listitem">
              <code>{line}</code>
            </Text>
          ))}
        </Flex>
        <Switch
          label="Use the wrapper of the counter plugin"
          isSelected={wrapped}
          onChange={setWrapped}
        />
        {wrapped && CounterWrapper ? (
          <CounterWrapper>
            <CounterPanel />
          </CounterWrapper>
        ) : (
          <CounterPanel />
        )}
      </Flex>
    </Box>
  );
}

const labPage = PageBlueprint.make({
  params: {
    path: '/lab',
    title: 'Lab',
    icon: <RiFlaskLine />,
    routeRef: createRouteRef(),
    loader: async () => <LabPage />,
  },
});

export const labPlugin = createFrontendPlugin({
  pluginId: 'lab',
  extensions: [labPage],
});
