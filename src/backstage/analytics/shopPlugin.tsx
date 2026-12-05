import {
  AnalyticsContext,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useAnalytics,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiShoppingCartLine } from '@remixicon/react';
import { useState } from 'react';

const drinks = [
  { name: 'Coffee', price: 3 },
  { name: 'Tea', price: 2 },
];

function BuyButton({ name, price }: { name: string; price: number }) {
  // The tracker knows the plugin and the extension it is used in.
  const analytics = useAnalytics();
  const [bought, setBought] = useState(0);

  const buy = () => {
    setBought(bought + 1);
    analytics.captureEvent('buy', name, { value: price });
  };

  return (
    <Flex gap="2" align="center">
      <Button variant="secondary" onPress={buy}>
        Buy {name}
      </Button>
      <Text color="secondary">{bought} bought</Text>
    </Flex>
  );
}

function ShopPage() {
  return (
    <Box p="4">
      {/* Adds an attribute to the context of all events from the components inside. */}
      <AnalyticsContext attributes={{ category: 'drinks' }}>
        <Flex direction="column" gap="2">
          {drinks.map((drink) => (
            <BuyButton key={drink.name} {...drink} />
          ))}
        </Flex>
      </AnalyticsContext>
    </Box>
  );
}

const shopPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Shop',
    icon: <RiShoppingCartLine />,
    routeRef: createRouteRef(),
    loader: async () => <ShopPage />,
  },
});

/** The plugin doesn't know where its events go, or whether the app tracks events at all. */
export const shopPlugin = createFrontendPlugin({
  pluginId: 'shop',
  extensions: [shopPage],
});
