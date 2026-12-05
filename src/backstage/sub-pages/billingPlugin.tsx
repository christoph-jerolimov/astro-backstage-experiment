import { createFrontendPlugin, SubPageBlueprint } from '@backstage/frontend-plugin-api';
import { Box, Flex, Text } from '@backstage/ui';
import { CurrentPath } from './settingsPlugin';

function BillingSettings() {
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Text as="p" role="status">
          You are on the free plan.
        </Text>
        <CurrentPath />
      </Flex>
    </Box>
  );
}

/**
 * A sub-page of another plugin. `attachTo` names the page and its input, the settings plugin
 * doesn't know this tab.
 */
const billingSubPage = SubPageBlueprint.make({
  attachTo: { id: 'page:settings', input: 'pages' },
  params: {
    path: 'billing',
    title: 'Billing',
    loader: async () => <BillingSettings />,
  },
});

export const billingPlugin = createFrontendPlugin({
  pluginId: 'billing',
  extensions: [billingSubPage],
});
