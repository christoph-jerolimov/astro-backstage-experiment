import {
  ApiBlueprint,
  createApiRef,
  createFrontendPlugin,
  createRouteRef,
  createSwappableComponent,
  createTranslationRef,
  PageBlueprint,
  useApi,
  useTranslationRef,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Text } from '@backstage/ui';
import { RiPulseLine } from '@remixicon/react';

export interface Service {
  name: string;
  state: 'up' | 'slow' | 'down';
}

/** Where the page gets its services from. */
export interface StatusApi {
  getServices(): Service[];
}

export const statusApiRef = createApiRef<StatusApi>().with({ id: 'status', pluginId: 'status' });

/** The texts of the plugin. */
export const statusTranslationRef = createTranslationRef({
  id: 'status',
  messages: {
    headline: 'Status of the services',
    problems: 'Services with problems: {{number}}',
  },
});

export interface StateBadgeProps {
  state: Service['state'];
}

/** How the plugin shows a state. An app can replace this component. */
export const StateBadge = createSwappableComponent<StateBadgeProps>({
  id: 'status.state-badge',
  loader: () => (props) => (
    <Text as="span" color="secondary">
      {props.state}
    </Text>
  ),
});

function StatusPage() {
  const services = useApi(statusApiRef).getServices();
  const { t } = useTranslationRef(statusTranslationRef);
  const problems = services.filter((service) => service.state !== 'up').length;
  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <Text as="h2" variant="title-small">
          {t('headline')}
        </Text>
        <Flex direction="column" gap="2" role="list" aria-label="Services">
          {services.map((service) => (
            <Flex key={service.name} role="listitem" gap="2" align="center">
              <Text as="span" weight="bold">
                {service.name}
              </Text>
              <StateBadge state={service.state} />
            </Flex>
          ))}
        </Flex>
        <Text as="p" role="status">
          {t('problems', { number: String(problems) })}
        </Text>
      </Flex>
    </Box>
  );
}

const rootRouteRef = createRouteRef();

/**
 * A plugin as it comes from npm: a page, an API with a default implementation, texts and a
 * component. The app that installs it can't change this file.
 */
export const statusPlugin = createFrontendPlugin({
  pluginId: 'status',
  title: 'Status',
  icon: <RiPulseLine />,
  routes: { root: rootRouteRef },
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/status',
        routeRef: rootRouteRef,
        loader: async () => <StatusPage />,
      },
    }),
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: statusApiRef,
          deps: {},
          factory: (): StatusApi => ({
            getServices: () => [
              { name: 'api', state: 'up' },
              { name: 'website', state: 'slow' },
              { name: 'worker', state: 'down' },
            ],
          }),
        }),
    }),
  ],
});
