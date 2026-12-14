import {
  ApiBlueprint,
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Text, TextField } from '@backstage/ui';
import { RiCompass3Line } from '@remixicon/react';
import { useEffect, useState, type FormEvent } from 'react';
import { weatherApiRef, WeatherClient, type Forecast } from './weatherApi';

const mono = { fontFamily: 'var(--bui-font-monospace)' };

/** Plugins of a usual app, and the one of this post. */
const examples = ['catalog', 'search', 'techdocs', 'weather', 'proxy'];

function DiscoveryPage() {
  const discoveryApi = useApi(coreApis.discovery);
  const weatherApi = useApi(weatherApiRef);
  const [baseUrls, setBaseUrls] = useState<string[]>();
  const [forecast, setForecast] = useState<Forecast>();

  useEffect(() => {
    // `getBaseUrl` returns a promise: an implementation may have to ask a service.
    Promise.all(examples.map((pluginId) => discoveryApi.getBaseUrl(pluginId))).then(setBaseUrls);
  }, [discoveryApi]);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="1" role="list" aria-label="Base URLs">
          {baseUrls?.map((baseUrl, index) => (
            <Text key={examples[index]} as="p" role="listitem">
              {examples[index]}: <span style={mono}>{baseUrl}</span>
            </Text>
          ))}
        </Flex>
        <BaseUrlForm />
        <Flex align="center" gap="3">
          <Button variant="secondary" onPress={() => weatherApi.getForecast().then(setForecast)}>
            Load the forecast
          </Button>
          {forecast && (
            <Text as="p" role="status" aria-label="Forecast">
              {forecast.sky} in {forecast.city}, says <span style={mono}>{forecast.url}</span>
            </Text>
          )}
        </Flex>
      </Flex>
    </Box>
  );
}

/** Asks the discovery API for the base URL of any plugin ID. */
function BaseUrlForm() {
  const discoveryApi = useApi(coreApis.discovery);
  const [pluginId, setPluginId] = useState('scaffolder');
  const [baseUrl, setBaseUrl] = useState<string>();

  const find = async (event: FormEvent) => {
    event.preventDefault();
    setBaseUrl(await discoveryApi.getBaseUrl(pluginId));
  };

  return (
    <form onSubmit={find}>
      <Flex direction="column" gap="3">
        <Flex gap="3" align="end">
          <TextField label="Plugin ID" size="small" value={pluginId} onChange={setPluginId} />
          <Button type="submit" size="small" variant="primary">
            Get the base URL
          </Button>
        </Flex>
        {baseUrl && (
          <Text as="p" role="status" aria-label="Base URL" style={mono}>
            {baseUrl}
          </Text>
        )}
      </Flex>
    </form>
  );
}

export const weatherPlugin = createFrontendPlugin({
  pluginId: 'weather',
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/',
        title: 'Discovery',
        icon: <RiCompass3Line />,
        routeRef: createRouteRef(),
        loader: async () => <DiscoveryPage />,
      },
    }),
    // The client gets the discovery API and the fetch API of the app.
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: weatherApiRef,
          deps: { discoveryApi: coreApis.discovery, fetchApi: coreApis.fetch },
          factory: (deps) => new WeatherClient(deps),
        }),
    }),
  ],
});
