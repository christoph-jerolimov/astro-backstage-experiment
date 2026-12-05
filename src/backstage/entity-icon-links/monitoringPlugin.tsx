import { createFrontendPlugin } from '@backstage/frontend-plugin-api';
import { useEntity } from '@backstage/plugin-catalog-react';
import { EntityIconLinkBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { RiChat3Line, RiDashboard3Line } from '@remixicon/react';

const CHAT_CHANNEL = 'example.com/chat-channel';

export const monitoringPlugin = createFrontendPlugin({
  pluginId: 'monitoring',
  extensions: [
    EntityIconLinkBlueprint.make({
      name: 'dashboard',
      params: {
        // A hook that returns the props of the link.
        useProps: () => {
          const { entity } = useEntity();
          return {
            label: 'Dashboard',
            icon: <RiDashboard3Line />,
            href: `https://dashboards.example.com/d/${entity.metadata.name}`,
          };
        },
      },
    }),
    EntityIconLinkBlueprint.make({
      name: 'chat',
      params: {
        filter: { [`metadata.annotations.${CHAT_CHANNEL}`]: { $exists: true } },
        useProps: () => {
          const { entity } = useEntity();
          const channel = entity.metadata.annotations?.[CHAT_CHANNEL];
          return {
            label: 'Chat',
            icon: <RiChat3Line />,
            title: `#${channel}`,
            href: `https://chat.example.com/channels/${channel}`,
          };
        },
      },
    }),
  ],
});
