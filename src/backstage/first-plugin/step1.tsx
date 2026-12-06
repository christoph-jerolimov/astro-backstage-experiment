import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Text } from '@backstage/ui';
import { RiPhoneLine } from '@remixicon/react';

// For now the data is a constant in the plugin.
const shifts = [
  { team: 'Team Web', person: 'Ada Lovelace', until: 'Friday' },
  { team: 'Team Backend', person: 'Grace Hopper', until: 'Monday' },
];

function ShiftsPage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="2" role="list" aria-label="Shifts">
        {shifts.map((shift) => (
          <Text key={shift.team} as="p" role="listitem">
            <strong>{shift.team}</strong>: {shift.person} until {shift.until}
          </Text>
        ))}
      </Flex>
    </Box>
  );
}

// A route ref is the name of a route. The page gives it a path, links ask it for the path.
const rootRouteRef = createRouteRef();

export const onCallPlugin = createFrontendPlugin({
  // The ID is in the IDs of all extensions of the plugin. This page is `page:on-call`.
  pluginId: 'on-call',
  // The header of the pages and the item of the navigation show the title and the icon.
  title: 'On call',
  icon: <RiPhoneLine />,
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/on-call',
        routeRef: rootRouteRef,
        // The app loads the page when a user opens it. In a real plugin this is
        // `() => import('./components/ShiftsPage').then(m => <m.ShiftsPage />)`.
        loader: async () => <ShiftsPage />,
      },
    }),
  ],
  // Other plugins and the app can link to the routes that are listed here.
  routes: { root: rootRouteRef },
});
