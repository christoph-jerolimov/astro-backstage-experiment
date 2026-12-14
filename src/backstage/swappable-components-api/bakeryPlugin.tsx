import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  ErrorDisplay,
  NotFoundErrorPage,
  PageBlueprint,
  PageLayout,
  Progress,
  useApi,
  useAppNode,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Select, Text } from '@backstage/ui';
import { RiCake3Line } from '@remixicon/react';
import { useState, type ComponentType } from 'react';
import { inspectComponent } from './inspectComponent';
import { PriceTag } from './PriceTag';

const components = { PriceTag, Progress, ErrorDisplay, NotFoundErrorPage, PageLayout };
const previews = ['PriceTag', 'Progress', 'ErrorDisplay'] as const;
type Preview = (typeof previews)[number];

const noop = () => {};

function BakeryPage() {
  const componentsApi = useApi(coreApis.internal.swappableComponents);
  const plugin = useAppNode()?.spec.plugin;
  const [preview, setPreview] = useState<Preview>('PriceTag');

  // The component that the API returns takes the props that the plugin passes: the API calls
  // `transformProps` of the ref. The type of `getComponent` has the props after that step.
  const Component = componentsApi.getComponent(components[preview].ref) as ComponentType<object>;
  const props = {
    PriceTag: { cents: 240 },
    Progress: {},
    ErrorDisplay: { plugin, error: new Error('The oven is cold'), resetError: noop },
  }[preview];

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="1" role="group" aria-label="Rendered by the plugin">
          <Text as="h2" variant="body-medium" weight="bold">
            Rendered by the plugin
          </Text>
          {/* What a plugin does: it renders the component, the component asks the API. */}
          <PriceTag cents={240} />
        </Flex>
        <Flex direction="column" gap="1" role="list" aria-label="Swappable components">
          <Text as="h2" variant="body-medium" weight="bold">
            Asked twice for the same ref
          </Text>
          {Object.entries(components).map(([name, component]) => {
            const info = inspectComponent(componentsApi, component);
            return (
              <Text key={name} as="p" role="listitem">
                {name}: <code>{info.id}</code>,{' '}
                {info.sameForEveryCall ? 'the same function' : 'another function'}
              </Text>
            );
          })}
        </Flex>
        <Select
          label="Component from getComponent"
          size="small"
          options={previews.map((value) => ({ value, label: value }))}
          value={preview}
          onChange={(value) => setPreview(value as Preview)}
        />
        <Box role="group" aria-label="Rendered with the API">
          <Component {...props} />
        </Box>
      </Flex>
    </Box>
  );
}

const bakeryPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Bakery',
    icon: <RiCake3Line />,
    routeRef: createRouteRef(),
    loader: async () => <BakeryPage />,
  },
});

export const bakeryPlugin = createFrontendPlugin({
  pluginId: 'bakery',
  extensions: [bakeryPage],
});
