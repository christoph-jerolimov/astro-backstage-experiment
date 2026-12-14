import { Flex, Text } from '@backstage/ui';
import { parseEvents } from './parseEvents';

/** Shows the definition of an API of the type `events` as a list of its events. */
export function EventsDefinitionWidget({ definition }: { definition: string }) {
  return (
    <Flex direction="column" gap="3" role="list" aria-label="Events">
      {parseEvents(definition).map((event) => (
        <Flex key={event.name} direction="column" gap="1" role="listitem">
          <Text weight="bold">
            <code>{event.name}</code>
          </Text>
          <Text>{event.description}</Text>
        </Flex>
      ))}
    </Flex>
  );
}
