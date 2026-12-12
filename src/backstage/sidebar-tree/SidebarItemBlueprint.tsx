import {
  coreExtensionData,
  createExtensionBlueprint,
  createExtensionInput,
  ExtensionBoundary,
  useAppLocation,
  useRouteRef,
  type RouteRef,
} from '@backstage/frontend-plugin-api';
import { Link, Text } from '@backstage/ui';
import { Fragment, type ReactNode } from 'react';
import { z } from 'zod';

export interface SidebarItemParams {
  /** The text of the item. */
  title: string;
  /** The page that the item links to. An item without one is a group for its children. */
  routeRef?: RouteRef<undefined>;
}

function ItemLink({ title, routeRef }: { title: string; routeRef: RouteRef<undefined> }) {
  const href = useRouteRef(routeRef)?.() ?? '/';
  const active = useAppLocation().pathname === href;
  return (
    <Link
      href={href}
      weight={active ? 'bold' : undefined}
      aria-current={active ? 'page' : undefined}
    >
      {title}
    </Link>
  );
}

/** One item of the sidebar. The items that are attached to it are its `children`. */
function SidebarItem({ title, routeRef, children }: SidebarItemParams & { children: ReactNode[] }) {
  return (
    <li>
      {routeRef ? (
        <ItemLink title={title} routeRef={routeRef} />
      ) : (
        <Text as="span" variant="body-small" color="secondary">
          {title}
        </Text>
      )}
      {children.length > 0 && (
        <ul aria-label={title} style={{ listStyle: 'none', margin: 0, paddingLeft: '1rem' }}>
          {children}
        </ul>
      )}
    </li>
  );
}

/**
 * A blueprint for the items of a sidebar. It has an output, as every blueprint, and an input
 * that takes the same data. So an item can be attached to the sidebar, or to another item.
 */
export const SidebarItemBlueprint = createExtensionBlueprint({
  kind: 'sidebar-item',
  // The parent of an item that doesn't name one: the sidebar itself, see `sidebarModule.tsx`.
  attachTo: { id: 'app/nav', input: 'children' },
  // What an item gives to its parent.
  output: [coreExtensionData.reactElement],
  // What an item takes from its children. It is the same data: that makes the tree.
  inputs: {
    children: createExtensionInput([coreExtensionData.reactElement]),
  },
  configSchema: {
    title: z.string().optional(),
  },
  *factory(params: SidebarItemParams, { inputs, config, node }) {
    // The elements of the children are complete: each of them has its own children inside.
    const elements = inputs.children.map((item) => (
      <Fragment key={item.node.spec.id}>{item.get(coreExtensionData.reactElement)}</Fragment>
    ));
    yield coreExtensionData.reactElement(
      // An error in an item is an error of the plugin of that item.
      <ExtensionBoundary node={node}>
        <SidebarItem title={config.title ?? params.title} routeRef={params.routeRef}>
          {elements}
        </SidebarItem>
      </ExtensionBoundary>,
    );
  },
});
