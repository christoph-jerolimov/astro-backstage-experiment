import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  FeatureFlagState,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Switch, Text } from '@backstage/ui';
import { RiFlagLine, RiRestartLine } from '@remixicon/react';
import { useState } from 'react';

function FlagsPage({ restart }: { restart: () => void }) {
  const featureFlagsApi = useApi(coreApis.featureFlags);
  // The flags that the plugins and modules of the app declared.
  const flags = featureFlagsApi.getRegisteredFlags();
  const [, setSaved] = useState(0);

  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <Flex direction="column" gap="2" role="group" aria-label="Feature flags">
          {flags.map((flag) => (
            <Switch
              key={flag.name}
              label={`${flag.name}: ${flag.description}`}
              isSelected={featureFlagsApi.isActive(flag.name)}
              onChange={(active) => {
                // The API keeps the flags of a viewer in the local storage of the browser.
                featureFlagsApi.save({
                  states: {
                    [flag.name]: active ? FeatureFlagState.Active : FeatureFlagState.None,
                  },
                  merge: true,
                });
                setSaved((count) => count + 1);
              }}
            />
          ))}
        </Flex>
        <Text as="p" color="secondary">
          The app reads the flags when it starts. A change shows after the next start.
        </Text>
        <Button variant="primary" iconStart={<RiRestartLine />} onPress={restart}>
          Start the app again
        </Button>
      </Flex>
    </Box>
  );
}

/**
 * A page with a switch for every flag, the way the user settings plugin of Backstage has
 * one. A real app reloads the browser tab after a change, this one calls `restart`.
 */
export function createFlagsPlugin(options: { restart: () => void }) {
  return createFrontendPlugin({
    pluginId: 'flags',
    extensions: [
      PageBlueprint.make({
        params: {
          path: '/flags',
          title: 'Feature flags',
          icon: <RiFlagLine />,
          routeRef: createRouteRef(),
          loader: async () => <FlagsPage restart={options.restart} />,
        },
      }),
    ],
  });
}
