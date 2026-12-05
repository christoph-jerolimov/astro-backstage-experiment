import { createFrontendPlugin, toastApiRef, useApi } from '@backstage/frontend-plugin-api';
import { useEntity } from '@backstage/plugin-catalog-react';
import { EntityContextMenuItemBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { RiChat3Line, RiNotification3Line } from '@remixicon/react';

const CHAT_CHANNEL = 'example.com/chat-channel';

export const chatPlugin = createFrontendPlugin({
  pluginId: 'chat',
  extensions: [
    // An item with an `href` is a link.
    EntityContextMenuItemBlueprint.make({
      name: 'open-channel',
      params: {
        icon: <RiChat3Line size={16} />,
        filter: { [`metadata.annotations.${CHAT_CHANNEL}`]: { $exists: true } },
        // A hook, it can use the entity and everything else that a component can use.
        useProps: () => {
          const { entity } = useEntity();
          const channel = entity.metadata.annotations?.[CHAT_CHANNEL];
          return {
            title: `Open #${channel}`,
            href: `https://chat.example.com/channels/${channel}`,
          };
        },
      },
    }),
    // An item with `onClick` is an action.
    EntityContextMenuItemBlueprint.make({
      name: 'page-owner',
      params: {
        icon: <RiNotification3Line size={16} />,
        useProps: () => {
          const { entity } = useEntity();
          const toastApi = useApi(toastApiRef);
          return {
            title: 'Page the owner',
            disabled: entity.spec?.lifecycle !== 'production',
            onClick: () => {
              toastApi.post({
                title: `Paged the owner of ${entity.metadata.title}`,
                status: 'success',
              });
            },
          };
        },
      },
    }),
  ],
});
