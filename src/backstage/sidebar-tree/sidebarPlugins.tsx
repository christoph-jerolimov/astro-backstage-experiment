import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  type RouteRef,
} from '@backstage/frontend-plugin-api';
import { Box, Text } from '@backstage/ui';
import { SidebarItemBlueprint } from './SidebarItemBlueprint';

/** The pages of this app are one paragraph each, the post is about the sidebar. */
function page(name: string, path: string, title: string, text: string, routeRef: RouteRef) {
  return PageBlueprint.make({
    name,
    params: {
      path,
      title,
      routeRef,
      loader: async () => (
        <Box p="4">
          <Text as="p">{text}</Text>
        </Box>
      ),
    },
  });
}

const overviewRouteRef = createRouteRef();
const ordersRouteRef = createRouteRef();

/** A group has no page. It attaches to the sidebar, the default of the blueprint. */
const shopGroup = SidebarItemBlueprint.make({
  params: { title: 'Shop' },
});

/**
 * A child names its parent. In the same plugin that is a reference to the input of the
 * parent, and TypeScript checks that the child has the data that the input takes.
 */
const overviewItem = SidebarItemBlueprint.make({
  name: 'overview',
  attachTo: shopGroup.inputs.children,
  params: { title: 'Overview', routeRef: overviewRouteRef },
});

const ordersItem = SidebarItemBlueprint.make({
  name: 'orders',
  attachTo: shopGroup.inputs.children,
  params: { title: 'Orders', routeRef: ordersRouteRef },
});

export const shopPlugin = createFrontendPlugin({
  pluginId: 'shop',
  extensions: [
    shopGroup,
    overviewItem,
    ordersItem,
    page('overview', '/', 'Overview', 'The shop has 3 services.', overviewRouteRef),
    page('orders', '/orders', 'Orders', '12 orders are on their way.', ordersRouteRef),
  ],
});

const deploymentsRouteRef = createRouteRef();
const productionRouteRef = createRouteRef();
const stagingRouteRef = createRouteRef();

/**
 * The parent is an item of another plugin. This plugin names it by its ID and does not
 * import the shop plugin. The item is a child and a parent at the same time.
 */
const deploymentsItem = SidebarItemBlueprint.make({
  attachTo: { id: 'sidebar-item:shop', input: 'children' },
  params: { title: 'Deployments', routeRef: deploymentsRouteRef },
});

const productionItem = SidebarItemBlueprint.make({
  name: 'production',
  attachTo: deploymentsItem.inputs.children,
  params: { title: 'Production', routeRef: productionRouteRef },
});

const stagingItem = SidebarItemBlueprint.make({
  name: 'staging',
  attachTo: deploymentsItem.inputs.children,
  params: { title: 'Staging', routeRef: stagingRouteRef },
});

export const deploymentsPlugin = createFrontendPlugin({
  pluginId: 'deployments',
  extensions: [
    deploymentsItem,
    productionItem,
    stagingItem,
    page('index', '/deployments', 'Deployments', '2 environments.', deploymentsRouteRef),
    page(
      'production',
      '/deployments/production',
      'Production',
      'orders v42 is in production.',
      productionRouteRef,
    ),
    page(
      'staging',
      '/deployments/staging',
      'Staging',
      'orders v43 is in staging.',
      stagingRouteRef,
    ),
  ],
});

const handbookRouteRef = createRouteRef();
const contactRouteRef = createRouteRef();

const helpGroup = SidebarItemBlueprint.make({
  params: { title: 'Help' },
});

export const helpPlugin = createFrontendPlugin({
  pluginId: 'help',
  extensions: [
    helpGroup,
    SidebarItemBlueprint.make({
      name: 'handbook',
      attachTo: helpGroup.inputs.children,
      params: { title: 'Handbook', routeRef: handbookRouteRef },
    }),
    SidebarItemBlueprint.make({
      name: 'contact',
      attachTo: helpGroup.inputs.children,
      params: { title: 'Contact', routeRef: contactRouteRef },
    }),
    page('handbook', '/handbook', 'Handbook', 'How the shop works.', handbookRouteRef),
    page('contact', '/contact', 'Contact', 'Ask in #shop-help.', contactRouteRef),
  ],
});
