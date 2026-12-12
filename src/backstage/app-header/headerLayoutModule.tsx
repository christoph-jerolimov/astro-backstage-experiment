import {
  coreExtensionData,
  createExtension,
  createExtensionInput,
  createFrontendModule,
} from '@backstage/frontend-plugin-api';
import { Flex, Link, Text } from '@backstage/ui';
import type { JSX, ReactNode } from 'react';
import { HeaderItemBlueprint, type HeaderItemPosition } from './HeaderItemBlueprint';

interface HeaderItem {
  id: string;
  position: HeaderItemPosition;
  element: JSX.Element;
}

function HeaderLayout(props: { items: HeaderItem[]; nav: ReactNode; content: ReactNode }) {
  const at = (position: HeaderItemPosition) =>
    props.items
      .filter((item) => item.position === position)
      .map((item) => (
        // The ID of the extension, to find the item of a plugin in the page.
        <div key={item.id} data-header-item={item.id}>
          {item.element}
        </div>
      ));
  return (
    <div style={{ minHeight: '22rem', display: 'flow-root' }}>
      <Flex
        role="banner"
        aria-label="App header"
        align="center"
        gap="4"
        px="4"
        py="2"
        bg="neutral"
        style={{ borderBottom: '1px solid var(--bui-border-1)', flexWrap: 'wrap' }}
      >
        <Flex align="center" gap="3">
          {at('start')}
        </Flex>
        <Flex align="center" justify="center" gap="3" style={{ flex: 1, minWidth: '8rem' }}>
          {at('center')}
        </Flex>
        <Flex align="center" gap="3">
          {at('end')}
        </Flex>
      </Flex>
      <Flex
        px="4"
        py="2"
        style={{ borderBottom: '1px solid var(--bui-border-1)', overflowX: 'auto' }}
      >
        {props.nav}
      </Flex>
      {props.content}
    </div>
  );
}

/**
 * The layout of the app, with a header above the navigation. It has the two inputs of every
 * `app/layout`, and a third one: the extension point for the items of the header.
 */
const headerLayout = createExtension({
  name: 'layout',
  attachTo: { id: 'app/root', input: 'children' },
  inputs: {
    nav: createExtensionInput([coreExtensionData.reactElement], { singleton: true }),
    content: createExtensionInput([coreExtensionData.reactElement], { singleton: true }),
    headerItems: createExtensionInput([
      coreExtensionData.reactElement,
      HeaderItemBlueprint.dataRefs.position,
    ]),
  },
  output: [coreExtensionData.reactElement],
  factory: ({ inputs }) => {
    // One entry per item that is attached to the input and enabled, in the order of the app.
    const items = inputs.headerItems.map((item) => ({
      id: item.node.spec.id,
      position: item.get(HeaderItemBlueprint.dataRefs.position),
      element: item.get(coreExtensionData.reactElement),
    }));
    return [
      coreExtensionData.reactElement(
        <HeaderLayout
          items={items}
          nav={inputs.nav.get(coreExtensionData.reactElement)}
          content={inputs.content.get(coreExtensionData.reactElement)}
        />,
      ),
    ];
  },
});

function CompanyLogo() {
  return (
    <Link href="/" aria-label="Example Corp, to the start page" style={{ textDecoration: 'none' }}>
      <Flex align="center" gap="2">
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <rect width="24" height="24" rx="6" fill="#4f46e5" />
          <path d="M7 7h10v2.5H9.5v1.3H16v2.4H9.5v1.3H17V17H7z" fill="#fff" />
        </svg>
        <Text as="span" weight="bold">
          Example Corp
        </Text>
      </Flex>
    </Link>
  );
}

/** The logo is an item like all others. It belongs to the app, so it is part of this module. */
const logoItem = HeaderItemBlueprint.make({
  name: 'logo',
  params: {
    position: 'start',
    loader: async () => <CompanyLogo />,
  },
});

export const headerLayoutModule = createFrontendModule({
  pluginId: 'app',
  extensions: [headerLayout, logoItem],
});
