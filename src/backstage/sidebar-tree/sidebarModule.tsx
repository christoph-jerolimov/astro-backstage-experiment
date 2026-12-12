import {
  coreApis,
  coreExtensionData,
  createExtensionInput,
  createFrontendModule,
  useApi,
} from '@backstage/frontend-plugin-api';
import appPlugin from '@backstage/plugin-app';
import { Flex, Text } from '@backstage/ui';
import { Fragment, type ReactNode } from 'react';

/**
 * The root of the tree. `app/nav` is the navigation of every Backstage app, the override
 * gives it an input for sidebar items and renders nothing else. The input can't have the
 * name `items`: `app/nav` has a deprecated input with that name.
 */
const sidebar = appPlugin.getExtension('app/nav').override({
  inputs: {
    children: createExtensionInput([coreExtensionData.reactElement]),
  },
  factory: (_originalFactory, { inputs }) => [
    coreExtensionData.reactElement(
      <nav aria-label="Sidebar">
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {inputs.children.map((item) => (
            <Fragment key={item.node.spec.id}>{item.get(coreExtensionData.reactElement)}</Fragment>
          ))}
        </ul>
      </nav>,
    ),
  ],
});

function SidebarLayout({ nav, content }: { nav: ReactNode; content: ReactNode }) {
  const title = useApi(coreApis.config).getOptionalString('app.title') ?? 'Backstage';
  return (
    <Flex gap="0" style={{ minHeight: '22rem' }}>
      <Flex
        direction="column"
        gap="3"
        p="4"
        bg="neutral"
        style={{ width: '13rem', flexShrink: 0, borderRight: '1px solid var(--bui-border-1)' }}
      >
        <Text as="span" weight="bold">
          {title}
        </Text>
        {nav}
      </Flex>
      <div style={{ flex: 1, minWidth: 0 }}>{content}</div>
    </Flex>
  );
}

/** The layout puts the navigation to the left of the pages. */
const sidebarLayout = appPlugin.getExtension('app/layout').override({
  factory: (_originalFactory, { inputs }) => [
    coreExtensionData.reactElement(
      <SidebarLayout
        nav={inputs.nav.get(coreExtensionData.reactElement)}
        content={inputs.content.get(coreExtensionData.reactElement)}
      />,
    ),
  ],
});

export const sidebarModule = createFrontendModule({
  pluginId: 'app',
  extensions: [sidebar, sidebarLayout],
});
