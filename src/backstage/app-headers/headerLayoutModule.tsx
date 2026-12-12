import {
  coreExtensionData,
  createExtensionInput,
  createFrontendModule,
} from '@backstage/frontend-plugin-api';
import appPlugin from '@backstage/plugin-app';
import { Flex } from '@backstage/ui';
import { Fragment, type ReactNode } from 'react';

interface Header {
  id: string;
  element: ReactNode;
}

/** All headers below each other, then the navigation, then the page. */
function HeaderLayout(props: { headers: Header[]; nav: ReactNode; content: ReactNode }) {
  return (
    <div style={{ minHeight: '22rem', display: 'flow-root' }}>
      {props.headers.map((header) => (
        <Fragment key={header.id}>{header.element}</Fragment>
      ))}
      <Flex px="4" py="2" style={{ borderBottom: '1px solid var(--bui-border-1)' }}>
        {props.nav}
      </Flex>
      {props.content}
    </div>
  );
}

/**
 * The override adds a third input to `app/layout`, next to `nav` and `content`. It is not a
 * singleton: every extension that attaches to it is one entry of the list.
 */
const layoutWithHeaders = appPlugin.getExtension('app/layout').override({
  inputs: {
    headers: createExtensionInput([coreExtensionData.reactElement]),
  },
  factory: (_originalFactory, { inputs }) => [
    coreExtensionData.reactElement(
      <HeaderLayout
        headers={inputs.headers.map((header) => ({
          id: header.node.spec.id,
          element: header.get(coreExtensionData.reactElement),
        }))}
        nav={inputs.nav.get(coreExtensionData.reactElement)}
        content={inputs.content.get(coreExtensionData.reactElement)}
      />,
    ),
  ],
});

export const headerLayoutModule = createFrontendModule({
  pluginId: 'app',
  extensions: [layoutWithHeaders],
});
