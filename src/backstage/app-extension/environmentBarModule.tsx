import { coreExtensionData, createFrontendModule } from '@backstage/frontend-plugin-api';
import appPlugin from '@backstage/plugin-app';
import { Flex, Text } from '@backstage/ui';
import { z } from 'zod';

/**
 * Rendered outside of the app: no router, no theme and no utility APIs are around it. What
 * it needs comes from the factory of the extension.
 */
function EnvironmentBar({ environment }: { environment: string }) {
  return (
    <Flex
      role="status"
      aria-label="Environment"
      justify="center"
      px="4"
      py="1"
      style={{ background: 'var(--bui-bg-warning)', color: 'var(--bui-fg-warning)' }}
    >
      <Text as="span" variant="body-small" weight="bold">
        {environment} environment
      </Text>
    </Flex>
  );
}

/**
 * `override` keeps the ID, the attachment point and the input of `app`. The factory calls
 * the original one, and renders its element below the bar.
 */
const appWithEnvironmentBar = appPlugin.getExtension('app').override({
  // The config that this override adds to the extension.
  configSchema: {
    environment: z.string().optional(),
  },
  factory(originalFactory, { config }) {
    const app = originalFactory().get(coreExtensionData.reactElement);
    return [
      coreExtensionData.reactElement(
        <>
          {config.environment && <EnvironmentBar environment={config.environment} />}
          {app}
        </>,
      ),
    ];
  },
});

export const environmentBarModule = createFrontendModule({
  pluginId: 'app',
  extensions: [appWithEnvironmentBar],
});
