import { createFrontendModule } from '@backstage/frontend-plugin-api';
import { SwappableComponentBlueprint } from '@backstage/plugin-app-react';
import { Flex, Text } from '@backstage/ui';
import { RiPriceTag3Line } from '@remixicon/react';
import { PriceTag, type PriceTagInnerProps } from './PriceTag';

function BoldPriceTag({ amount }: PriceTagInnerProps) {
  return (
    <Flex align="center" gap="2">
      <RiPriceTag3Line aria-hidden />
      <Text as="p" weight="bold">
        Only {amount}
      </Text>
    </Flex>
  );
}

/** The swappable components API gets the output of this extension, and returns its component. */
const priceTag = SwappableComponentBlueprint.make({
  name: 'price-tag',
  params: (defineParams) =>
    defineParams({
      component: PriceTag,
      loader: () => BoldPriceTag,
    }),
});

export const priceTagModule = createFrontendModule({
  pluginId: 'app',
  extensions: [priceTag],
});
