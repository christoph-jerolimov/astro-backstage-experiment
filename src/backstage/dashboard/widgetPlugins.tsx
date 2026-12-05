import {
  ApiBlueprint,
  createApiRef,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiRocketLine } from '@remixicon/react';
import { useState } from 'react';
import { DashboardWidgetBlueprint } from './DashboardWidgetBlueprint';

interface DeploymentsApi {
  getDeployments(): { service: string; version: string }[];
}

const deploymentsApiRef = createApiRef<DeploymentsApi>().with({
  id: 'deployments',
  pluginId: 'deployments',
});

function DeploymentList({ limit }: { limit?: number }) {
  const deployments = useApi(deploymentsApiRef).getDeployments().slice(0, limit);
  return (
    <Flex direction="column" gap="1" role="list" aria-label="Deployments">
      {deployments.map((deployment) => (
        <Text key={deployment.service} as="p" role="listitem">
          {deployment.service} {deployment.version}
        </Text>
      ))}
    </Flex>
  );
}

/**
 * A plugin with a page of its own, that also contributes a widget to the dashboard. The widget
 * is an extension of this plugin: it uses the utility API of this plugin.
 */
export const deploymentsPlugin = createFrontendPlugin({
  pluginId: 'deployments',
  extensions: [
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: deploymentsApiRef,
          deps: {},
          factory: () => ({
            getDeployments: () => [
              { service: 'orders', version: 'v42' },
              { service: 'payments', version: 'v17' },
              { service: 'search', version: 'v8' },
            ],
          }),
        }),
    }),
    PageBlueprint.make({
      params: {
        path: '/deployments',
        title: 'Deployments',
        icon: <RiRocketLine />,
        routeRef: createRouteRef(),
        loader: async () => (
          <Box p="4">
            <DeploymentList />
          </Box>
        ),
      },
    }),
    DashboardWidgetBlueprint.make({
      params: {
        title: 'Latest deployments',
        loader: async () => <DeploymentList limit={2} />,
      },
    }),
  ],
});

function OnCall() {
  const [paged, setPaged] = useState(false);
  return (
    <Flex direction="column" gap="2" align="start">
      <Text as="p" role="status">
        {paged ? 'Grace is on her way.' : 'Grace is on call.'}
      </Text>
      <Button size="small" variant="secondary" isDisabled={paged} onPress={() => setPaged(true)}>
        Page Grace
      </Button>
    </Flex>
  );
}

/** A plugin without pages, all it adds to the app is a widget. */
export const onCallPlugin = createFrontendPlugin({
  pluginId: 'on-call',
  extensions: [
    DashboardWidgetBlueprint.make({
      params: {
        title: 'On call',
        loader: async () => <OnCall />,
      },
    }),
  ],
});
