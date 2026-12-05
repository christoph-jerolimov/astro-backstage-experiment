import { createFrontendPlugin } from '@backstage/frontend-plugin-api';
import {
  useEntityList,
  type DefaultEntityFilters,
  type EntityFilter,
} from '@backstage/plugin-catalog-react';
import { CatalogFilterBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { Checkbox } from '@backstage/ui';

const CHAT_CHANNEL = 'example.com/chat-channel';

/** What the catalog is asked for while the filter is on. */
class ChatChannelFilter implements EntityFilter {
  getCatalogQuery() {
    return { [`metadata.annotations.${CHAT_CHANNEL}`]: { $exists: true } };
  }
}

type Filters = DefaultEntityFilters & { chatChannel?: ChatChannelFilter };

function ChatChannelPicker() {
  // The filters of the list, shared by all filter components and the table.
  const { filters, updateFilters } = useEntityList<Filters>();
  return (
    <Checkbox
      isSelected={Boolean(filters.chatChannel)}
      onChange={(selected) =>
        updateFilters({ chatChannel: selected ? new ChatChannelFilter() : undefined })
      }
    >
      With a chat channel
    </Checkbox>
  );
}

export const chatFilterPlugin = createFrontendPlugin({
  pluginId: 'chat',
  extensions: [
    CatalogFilterBlueprint.make({
      name: 'channel',
      params: {
        loader: async () => <ChatChannelPicker />,
      },
    }),
  ],
});
