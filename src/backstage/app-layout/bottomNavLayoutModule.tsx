import {
  coreApis,
  coreExtensionData,
  createFrontendModule,
  useApi,
} from '@backstage/frontend-plugin-api';
import appPlugin from '@backstage/plugin-app';
import { Flex, Text } from '@backstage/ui';
import type { ReactNode } from 'react';

/** The content comes first, the navigation is a bar at the bottom, like in an app on a phone. */
function BottomNavLayout({ nav, content }: { nav: ReactNode; content: ReactNode }) {
  const title = useApi(coreApis.config).getOptionalString('app.title') ?? 'Backstage';
  return (
    <Flex direction="column" style={{ minHeight: '22rem' }}>
      <div style={{ flex: 1 }}>{content}</div>
      <Flex
        align="center"
        justify="between"
        px="4"
        py="2"
        bg="neutral"
        role="contentinfo"
        style={{ borderTop: '1px solid var(--bui-border-1)' }}
      >
        {nav}
        <Text as="span" variant="body-small" color="secondary">
          {title}
        </Text>
      </Flex>
    </Flex>
  );
}

/**
 * The override keeps the ID, the attachment point and the two inputs of `app/layout`. Only
 * the factory is new: it places the elements of the inputs in its own layout.
 */
const bottomNavLayout = appPlugin.getExtension('app/layout').override({
  factory: (_originalFactory, { inputs }) => [
    coreExtensionData.reactElement(
      <BottomNavLayout
        nav={inputs.nav.get(coreExtensionData.reactElement)}
        content={inputs.content.get(coreExtensionData.reactElement)}
      />,
    ),
  ],
});

export const bottomNavLayoutModule = createFrontendModule({
  pluginId: 'app',
  extensions: [bottomNavLayout],
});
