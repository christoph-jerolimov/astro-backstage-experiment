import {
  ApiBlueprint,
  coreApis,
  createApiRef,
  createFrontendPlugin,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Link, Text } from '@backstage/ui';
import { RiPulseLine } from '@remixicon/react';
import { z } from 'zod';
import { readStatusSettings, type StatusSettings } from './statusConfig';

export interface StatusApi {
  /** What the plugin read from the config, or `undefined` for an app without the key. */
  readonly settings: StatusSettings | undefined;
  /** The state of a service. A real plugin asks its backend. */
  getState(service: string): 'Operational' | 'Degraded';
}

export const statusApiRef = createApiRef<StatusApi>().with({ id: 'status', pluginId: 'status' });

/**
 * The API of the plugin reads the config, once, when the app creates it. The components
 * ask the API, and never the config.
 */
const statusApi = ApiBlueprint.make({
  params: (defineParams) =>
    defineParams({
      api: statusApiRef,
      deps: { config: coreApis.config },
      factory: ({ config }) => ({
        settings: readStatusSettings(config),
        getState: (service) => (service === 'payments' ? 'Degraded' : 'Operational'),
      }),
    }),
});

function StatusPage({ compact }: { compact: boolean }) {
  const { settings, getState } = useApi(statusApiRef);

  if (!settings) {
    return (
      <Box p="4">
        <Text as="p">
          The status plugin is not set up. Add <code>status.provider.url</code> to the{' '}
          <code>app-config.yaml</code>.
        </Text>
      </Box>
    );
  }

  return (
    <Flex direction="column" gap="3" p="4">
      <Text as="p">
        The page asks every {settings.refreshSeconds} seconds.{' '}
        <Link href={settings.url} target="_blank" rel="noreferrer">
          Open the status page
        </Link>
      </Text>
      {settings.services.length === 0 ? (
        <Text as="p">The config lists no services.</Text>
      ) : (
        <ul aria-label="Services" style={{ margin: 0, padding: 0, listStyle: 'none' }}>
          {settings.services.map((service) => (
            <li key={service.name} style={{ padding: compact ? '2px 0' : '8px 0' }}>
              <Text as="span" weight="bold">
                {service.title}
              </Text>
              {!compact && (
                <Text as="span" color="secondary">
                  {' '}
                  ({service.name})
                </Text>
              )}
              <Text as="span">: {getState(service.name)}</Text>
            </li>
          ))}
        </ul>
      )}
    </Flex>
  );
}

/**
 * The page has a config of its own, next to `path` and `title` that every page has. It is
 * not a key of the plugin in the `app-config.yaml`: an app sets it for this extension,
 * under `app.extensions`.
 */
const statusPage = PageBlueprint.makeWithOverrides({
  configSchema: {
    compact: z.boolean().default(false),
  },
  factory(originalFactory, { config }) {
    return originalFactory({
      path: '/status',
      title: 'Status',
      loader: async () => <StatusPage compact={config.compact} />,
    });
  },
});

export const statusPlugin = createFrontendPlugin({
  pluginId: 'status',
  title: 'Status',
  icon: <RiPulseLine />,
  extensions: [statusApi, statusPage],
});
