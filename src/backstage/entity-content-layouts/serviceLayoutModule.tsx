import { createFrontendModule } from '@backstage/frontend-plugin-api';
import {
  EntityContentLayoutBlueprint,
  type EntityContentLayoutProps,
} from '@backstage/plugin-catalog-react/alpha';
import { Flex, Grid, Text } from '@backstage/ui';

/** Shows the info cards in a row above the other cards, and not in a column next to them. */
function ServiceLayout({ cards }: EntityContentLayoutProps) {
  const infoCards = cards.filter((card) => card.type === 'info');
  const contentCards = cards.filter((card) => card.type !== 'info');
  return (
    <Flex direction="column" gap="4">
      <Text as="h2" variant="title-small">
        Facts
      </Text>
      <Grid.Root columns={{ initial: '1', sm: '2' }} gap="4">
        {infoCards.map((card, index) => (
          <Grid.Item key={index}>{card.element}</Grid.Item>
        ))}
      </Grid.Root>
      <Text as="h2" variant="title-small">
        Details
      </Text>
      {contentCards.map((card, index) => (
        <div key={index}>{card.element}</div>
      ))}
    </Flex>
  );
}

/**
 * A layout is an extension for the overview of the catalog plugin, it is installed with a
 * module for that plugin.
 */
export const serviceLayoutModule = createFrontendModule({
  pluginId: 'catalog',
  extensions: [
    EntityContentLayoutBlueprint.make({
      name: 'service',
      params: {
        // All other entities keep the layout of the catalog plugin.
        filter: { kind: 'component', 'spec.type': 'service' },
        loader: async () => ServiceLayout,
      },
    }),
  ],
});
