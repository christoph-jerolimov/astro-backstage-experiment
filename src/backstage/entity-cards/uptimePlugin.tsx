import { createFrontendPlugin } from '@backstage/frontend-plugin-api';
import { EntityInfoCard, useEntity } from '@backstage/plugin-catalog-react';
import { EntityCardBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { Link, Text } from '@backstage/ui';

const UPTIME = 'example.com/uptime';
const CHAT_CHANNEL = 'example.com/chat-channel';

function UptimeCard() {
  // The entity of the page that the card is on.
  const { entity } = useEntity();
  const uptime = Number(entity.metadata.annotations?.[UPTIME]);
  const minutes = Math.round((30 * 24 * 60 * (100 - uptime)) / 100);
  return (
    <EntityInfoCard title="Uptime">
      <Text as="p">
        The target of {entity.metadata.title} is an uptime of <strong>{uptime} %</strong>. That
        allows {minutes} minutes of downtime in 30 days.
      </Text>
    </EntityInfoCard>
  );
}

function ChatCard() {
  const { entity } = useEntity();
  const channel = entity.metadata.annotations?.[CHAT_CHANNEL];
  return (
    <EntityInfoCard title="Chat">
      <Link href={`https://chat.example.com/channels/${channel}`}>#{channel}</Link>
    </EntityInfoCard>
  );
}

export const uptimePlugin = createFrontendPlugin({
  pluginId: 'uptime',
  extensions: [
    EntityCardBlueprint.make({
      params: {
        // Only for entities that have the annotation, the card can rely on it.
        filter: { [`metadata.annotations.${UPTIME}`]: { $exists: true } },
        loader: async () => <UptimeCard />,
      },
    }),
    EntityCardBlueprint.make({
      name: 'chat',
      params: {
        // In the narrow column, next to the content.
        type: 'info',
        filter: (entity) => Boolean(entity.metadata.annotations?.[CHAT_CHANNEL]),
        loader: async () => <ChatCard />,
      },
    }),
  ],
});
