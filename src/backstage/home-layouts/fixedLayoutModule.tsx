import { createFrontendModule } from '@backstage/frontend-plugin-api';
import {
  HomePageLayoutBlueprint,
  type HomePageLayoutProps,
} from '@backstage/plugin-home-react/alpha';
import { Box, Text } from '@backstage/ui';

/** A home page that nobody can change: the widgets of the config, each in its place. */
function FixedLayout({ widgets, defaultConfig = [] }: HomePageLayoutProps) {
  const cells = defaultConfig.flatMap((item) => {
    // The config names a widget, the element to render is in the list of all widgets.
    const widget = widgets.find(({ name }) => name === item.component);
    return widget ? [{ item, widget }] : [];
  });
  return (
    <Box p="4">
      <Text as="h1" variant="title-small">
        Home of the shop teams
      </Text>
      <Box
        mt="4"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(12, 1fr)',
          gridAutoRows: 'minmax(3rem, auto)',
          gap: '1rem',
        }}
      >
        {cells.map(({ item, widget }) => (
          <section
            key={widget.name}
            aria-label={widget.title}
            style={{
              // A grid with one cell, it stretches the card of the widget to its size.
              display: 'grid',
              gridColumn: `${item.column + 1} / span ${item.width}`,
              gridRow: `${item.row + 1} / span ${item.height}`,
            }}
          >
            {widget.component}
          </section>
        ))}
      </Box>
    </Box>
  );
}

/**
 * The home page accepts a layout only from its own plugin, the layout is installed with a
 * module for the home plugin.
 */
export const fixedLayoutModule = createFrontendModule({
  pluginId: 'home',
  extensions: [
    HomePageLayoutBlueprint.make({
      params: {
        loader: async () => FixedLayout,
      },
    }),
  ],
});
