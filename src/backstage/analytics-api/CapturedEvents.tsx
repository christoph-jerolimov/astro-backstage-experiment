import { useApi } from '@backstage/frontend-plugin-api';
import { Flex, Text } from '@backstage/ui';
import { useSyncExternalStore } from 'react';
import { eventLogApiRef } from '../analytics/eventLogApi';
import { formatEvent } from './formatEvent';

/**
 * Lists what the analytics implementation of the app got. The implementation is the one of
 * the post about the `AnalyticsImplementationBlueprint`, it keeps the events in a utility API.
 */
export function CapturedEvents() {
  const eventLogApi = useApi(eventLogApiRef);
  const events = useSyncExternalStore(eventLogApi.subscribe, eventLogApi.getEvents);
  return (
    <Flex direction="column" gap="2">
      <Text as="h2" weight="bold">
        Captured events
      </Text>
      <Flex direction="column" gap="2" role="list" aria-label="Captured events">
        {events.map(formatEvent).map((event, index) => (
          <Flex key={index} direction="column" gap="0" role="listitem">
            <Text>{event.summary}</Text>
            <Text variant="body-small" color="secondary">
              <code>
                {event.attributes && `attributes: ${event.attributes}, `}
                context: {event.context}
              </code>
            </Text>
          </Flex>
        ))}
      </Flex>
    </Flex>
  );
}
