import {
  createExternalRouteRef,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useRouteRef,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Link, Text } from '@backstage/ui';
import { RiShoppingBag3Line } from '@remixicon/react';

const orders = ['1042, two chairs', '1043, a lamp', '1044, a desk'];

const rootRouteRef = createRouteRef();

/** A page that this plugin links to and does not have. The app decides which page it is. */
const helpRouteRef = createExternalRouteRef();

/**
 * An external route with a default: when the app has a plugin with the ID `handbook` and a
 * route with the name `root`, the route leads there, without any config.
 */
const handbookRouteRef = createExternalRouteRef({ defaultTarget: 'handbook.root' });

function OrdersPage() {
  // For an external route that is not bound, the hook returns nothing.
  const helpLink = useRouteRef(helpRouteRef);
  const handbookLink = useRouteRef(handbookRouteRef);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="1" role="list" aria-label="Orders">
          {orders.map((order) => (
            <Text key={order} as="p" role="listitem">
              Order {order}
            </Text>
          ))}
        </Flex>
        <Flex gap="4" role="list" aria-label="Links of the orders plugin">
          {helpLink && (
            <Box role="listitem">
              <Link href={helpLink()}>Ask for help</Link>
            </Box>
          )}
          {handbookLink && (
            <Box role="listitem">
              <Link href={handbookLink()}>Read the handbook</Link>
            </Box>
          )}
          {!helpLink && !handbookLink && (
            <Text role="listitem" color="secondary">
              This app has no pages for these links.
            </Text>
          )}
        </Flex>
      </Flex>
    </Box>
  );
}

export const ordersPlugin = createFrontendPlugin({
  pluginId: 'orders',
  // The names of the routes. With the ID of the plugin they are the IDs in the config:
  // `orders.root`, `orders.help` and `orders.handbook`.
  routes: { root: rootRouteRef },
  externalRoutes: { help: helpRouteRef, handbook: handbookRouteRef },
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/',
        title: 'Orders',
        icon: <RiShoppingBag3Line />,
        routeRef: rootRouteRef,
        loader: async () => <OrdersPage />,
      },
    }),
  ],
});
