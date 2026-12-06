import {
  ApiBlueprint,
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { EntityRefLink } from '@backstage/plugin-catalog-react';
import { Box, Flex, Text } from '@backstage/ui';
import { RiPhoneLine } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { OnCallClient, onCallApiRef, type Shift } from './api';

/** Loads the shifts with the API of the plugin. */
export function useShifts() {
  const onCallApi = useApi(onCallApiRef);
  const [state, setState] = useState<{ shifts?: Shift[]; error?: Error }>({});

  useEffect(() => {
    let active = true;
    onCallApi.getShifts().then(
      (shifts) => active && setState({ shifts }),
      (error) => active && setState({ error }),
    );
    return () => {
      active = false;
    };
  }, [onCallApi]);

  return state;
}

function ShiftsPage() {
  const { shifts, error } = useShifts();
  if (error) {
    return (
      <Box p="4">
        <Text as="p" role="alert">
          The shifts are not available: {error.message}
        </Text>
      </Box>
    );
  }
  if (!shifts) return null;
  return (
    <Box p="4">
      <Flex direction="column" gap="2" role="list" aria-label="Shifts">
        {shifts.map((shift) => (
          <Text key={shift.team} as="p" role="listitem">
            {/* The team is an entity of the catalog. This is a link to its page. */}
            <EntityRefLink entityRef={shift.team} />: {shift.person} until {shift.until}
          </Text>
        ))}
      </Flex>
    </Box>
  );
}

export const rootRouteRef = createRouteRef();

export const shiftsPage = PageBlueprint.make({
  params: {
    path: '/on-call',
    routeRef: rootRouteRef,
    loader: async () => <ShiftsPage />,
  },
});

/** The plugin brings the default implementation of its API. An app can replace it. */
export const onCallApi = ApiBlueprint.make({
  params: (defineParams) =>
    defineParams({
      api: onCallApiRef,
      // The APIs that the factory needs. The app creates them first.
      deps: { fetchApi: coreApis.fetch },
      factory: ({ fetchApi }) => new OnCallClient({ fetchApi }),
    }),
});

export const onCallPlugin = createFrontendPlugin({
  pluginId: 'on-call',
  title: 'On call',
  icon: <RiPhoneLine />,
  extensions: [shiftsPage, onCallApi],
  routes: { root: rootRouteRef },
});
