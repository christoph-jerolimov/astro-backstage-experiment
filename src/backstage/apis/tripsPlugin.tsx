import {
  ApiBlueprint,
  createFrontendModule,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Text } from '@backstage/ui';
import { RiRoadMapLine } from '@remixicon/react';
import {
  createTripsApi,
  distanceApiRef,
  imperialDistanceApi,
  metricDistanceApi,
  tripsApiRef,
} from './tripsApi';

function TripsPage() {
  // The page asks for the API by its ref, it doesn't know where the implementation comes from.
  const tripsApi = useApi(tripsApiRef);
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="2" role="list" aria-label="Trips">
          {tripsApi.getTrips().map((trip) => (
            <Text key={trip.from} as="p" role="listitem">
              {trip.from} to {trip.to}: {trip.distance}
            </Text>
          ))}
        </Flex>
        <Text as="p" weight="bold" role="status">
          Total: {tripsApi.getTotalDistance()}
        </Text>
      </Flex>
    </Box>
  );
}

/** The default implementation of the distance API, an extension with the ID `api:trips/distance`. */
const distanceApi = ApiBlueprint.make({
  name: 'distance',
  params: (defineParams) =>
    defineParams({
      api: distanceApiRef,
      deps: {},
      factory: () => metricDistanceApi,
    }),
});

/** An API with a dependency: the factory gets the implementations of the APIs in `deps`. */
const tripsApi = ApiBlueprint.make({
  params: (defineParams) =>
    defineParams({
      api: tripsApiRef,
      deps: { distanceApi: distanceApiRef },
      factory: ({ distanceApi }) => createTripsApi(distanceApi),
    }),
});

const tripsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Trips',
    icon: <RiRoadMapLine />,
    routeRef: createRouteRef(),
    loader: async () => <TripsPage />,
  },
});

export const tripsPlugin = createFrontendPlugin({
  pluginId: 'trips',
  extensions: [distanceApi, tripsApi, tripsPage],
});

/**
 * A module for the trips plugin with an extension of the same kind and name. It replaces the
 * distance API of the plugin, the trips API and the page are still the ones of the plugin.
 */
export const imperialTripsModule = createFrontendModule({
  pluginId: 'trips',
  extensions: [
    ApiBlueprint.make({
      name: 'distance',
      params: (defineParams) =>
        defineParams({
          api: distanceApiRef,
          deps: {},
          factory: () => imperialDistanceApi,
        }),
    }),
  ],
});
