import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Text } from '@backstage/ui';
import { RiCalendarLine, RiRocketLine } from '@remixicon/react';

const releases = [
  { name: 'Shop 4.2', day: 'Monday', by: 'Ada Lovelace', changes: 12 },
  { name: 'Invoices 1.9', day: 'Wednesday', by: 'Grace Hopper', changes: 3 },
  { name: 'Shop 4.3', day: 'Friday', by: 'Ada Lovelace', changes: 7 },
];

function ReleasesPage() {
  // A component can ask for a flag when it renders. This needs no reload of the page:
  // the next time the page is shown, it has the new value.
  const details = useApi(coreApis.featureFlags).isActive('release-details');
  return (
    <Box p="4">
      <Flex direction="column" gap="2" role="list" aria-label="Releases">
        {releases.map((release) => (
          <Text key={release.name} as="p" role="listitem">
            <strong>{release.name}</strong> on {release.day}
            {details && `, by ${release.by}, with ${release.changes} changes`}
          </Text>
        ))}
      </Flex>
    </Box>
  );
}

function CalendarPage() {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  return (
    <Box p="4">
      <Flex direction="column" gap="2" role="list" aria-label="Days of the week">
        {days.map((day) => {
          const names = releases.filter((release) => release.day === day);
          return (
            <Text key={day} as="p" role="listitem">
              <strong>{day}</strong>:{' '}
              {names.length ? names.map((release) => release.name).join(', ') : 'no release'}
            </Text>
          );
        })}
      </Flex>
    </Box>
  );
}

export const releasesPlugin = createFrontendPlugin({
  pluginId: 'releases',
  // The flags of the plugin. The settings of the user list them with their description.
  featureFlags: [
    { name: 'release-details', description: 'Shows who made a release, and how large it is' },
    { name: 'release-calendar', description: 'Adds a page with the releases of the week' },
  ],
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/releases',
        title: 'Releases',
        icon: <RiRocketLine />,
        routeRef: createRouteRef(),
        loader: async () => <ReleasesPage />,
      },
    }),
    PageBlueprint.make({
      name: 'calendar',
      // The app only creates this page when the flag is on. It checks that once, when it
      // starts. So this flag needs a reload of the page.
      if: { featureFlags: { $contains: 'release-calendar' } },
      params: {
        path: '/release-calendar',
        title: 'Release calendar',
        icon: <RiCalendarLine />,
        routeRef: createRouteRef(),
        loader: async () => <CalendarPage />,
      },
    }),
  ],
});
