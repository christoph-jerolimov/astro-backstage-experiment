import {
  ApiBlueprint,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { AnalyticsImplementationBlueprint } from '@backstage/plugin-app-react';
import { Box, Flex, Text } from '@backstage/ui';
import { RiListCheck2 } from '@remixicon/react';
import { useSyncExternalStore } from 'react';
import { createEventLogApi, eventLogApiRef } from './eventLogApi';

function EventsPage() {
  const eventLogApi = useApi(eventLogApiRef);
  const events = useSyncExternalStore(eventLogApi.subscribe, eventLogApi.getEvents);
  return (
    <Box p="4">
      <Flex direction="column" gap="2" role="list" aria-label="Events">
        {events.map((event, index) => (
          <Flex key={index} gap="2" role="listitem">
            <Text weight="bold">{event.action}</Text>
            <Text>{event.subject}</Text>
            {event.value !== undefined && <Text>({event.value})</Text>}
            <Text color="secondary">
              from <code>{event.context.extensionId}</code>
              {event.context.category && ` in ${event.context.category}`}
            </Text>
          </Flex>
        ))}
      </Flex>
    </Box>
  );
}

const eventLogApi = ApiBlueprint.make({
  params: (defineParams) =>
    defineParams({
      api: eventLogApiRef,
      deps: {},
      factory: () => createEventLogApi(),
    }),
});

/**
 * Receives all events of the app. Like a utility API it is created by a factory that can
 * depend on other APIs, an app can have more than one implementation.
 */
const eventLogAnalytics = AnalyticsImplementationBlueprint.make({
  params: (defineParams) =>
    defineParams({
      deps: { eventLogApi: eventLogApiRef },
      factory: ({ eventLogApi }) => ({
        captureEvent: (event) => eventLogApi.add(event),
      }),
    }),
});

const eventsPage = PageBlueprint.make({
  params: {
    path: '/events',
    title: 'Events',
    icon: <RiListCheck2 />,
    routeRef: createRouteRef(),
    loader: async () => <EventsPage />,
  },
});

export const eventLogPlugin = createFrontendPlugin({
  pluginId: 'event-log',
  extensions: [eventLogApi, eventLogAnalytics, eventsPage],
});
