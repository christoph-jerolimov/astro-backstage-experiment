import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Card, CardBody, Flex, Text } from '@backstage/ui';
import { RiPaletteLine } from '@remixicon/react';

function PalettePage() {
  const themes = useApi(coreApis.appTheme).getInstalledThemes();
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex gap="2">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="tertiary">Tertiary</Button>
        </Flex>
        <Card>
          <CardBody>
            <Flex direction="column" gap="2">
              <Text as="p" weight="bold">
                The themes of this app
              </Text>
              <Flex direction="column" gap="1" role="list" aria-label="Themes">
                {themes.map((theme) => (
                  <Text key={theme.id} as="p" color="secondary" role="listitem">
                    {theme.title} ({theme.variant})
                  </Text>
                ))}
              </Flex>
            </Flex>
          </CardBody>
        </Card>
      </Flex>
    </Box>
  );
}

const palettePage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Palette',
    icon: <RiPaletteLine />,
    routeRef: createRouteRef(),
    loader: async () => <PalettePage />,
  },
});

/** The plugin doesn't know the themes of the app, it only uses components of Backstage UI. */
export const palettePlugin = createFrontendPlugin({
  pluginId: 'palette',
  extensions: [palettePage],
});
