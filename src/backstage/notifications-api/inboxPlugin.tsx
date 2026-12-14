import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { notificationsApiRef, useNotificationsApi } from '@backstage/plugin-notifications';
import type { Notification } from '@backstage/plugin-notifications-common';
import { Box, Button, Flex, Select, Text } from '@backstage/ui';
import { RiInboxLine } from '@remixicon/react';
import { useState } from 'react';
import { inboxFilters } from './inboxFilters';

/** The time as text. The client for the backend returns the dates as strings of JSON. */
const utc = (date: Date | string) => new Date(date).toISOString().slice(0, 16).replace('T', ' ');

function InboxPage() {
  const notificationsApi = useApi(notificationsApiRef);
  const [filter, setFilter] = useState('All');

  // The hook of the plugin calls the API, and again when `retry` is called.
  const { value, retry } = useNotificationsApi(
    (api) => Promise.all([api.getStatus(), api.getNotifications(inboxFilters[filter])]),
    [filter],
  );

  const update = async (ids: string[], change: { read?: boolean; saved?: boolean }) => {
    // One call for any number of notifications. It returns the changed ones, the page
    // asks for the status and the list again.
    await notificationsApi.updateNotifications({ ids, ...change });
    retry();
  };

  if (!value) return null;
  const [status, { notifications, totalCount }] = value;
  const unread = notifications.filter((notification) => !notification.read);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex gap="3" align="end">
          <Select
            label="Filter"
            size="small"
            options={Object.keys(inboxFilters).map((name) => ({ value: name, label: name }))}
            value={filter}
            onChange={(name) => setFilter(String(name))}
          />
          <Button
            size="small"
            variant="secondary"
            isDisabled={unread.length === 0}
            onPress={() =>
              update(
                unread.map((notification) => notification.id),
                { read: true },
              )
            }
          >
            Mark these as read
          </Button>
        </Flex>
        <Text as="p" role="status">
          {status.unread} unread and {status.read} read notifications. The filter matches{' '}
          {totalCount}, the list has {notifications.length}.
        </Text>
        <Flex direction="column" gap="3" role="list" aria-label="Notifications">
          {notifications.map((notification) => (
            <InboxItem key={notification.id} notification={notification} onUpdate={update} />
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}

function InboxItem(props: {
  notification: Notification;
  onUpdate: (ids: string[], change: { read?: boolean; saved?: boolean }) => void;
}) {
  const { id, payload, origin, created, read, saved } = props.notification;
  return (
    <Flex role="listitem" align="center" justify="between" gap="3">
      <Flex direction="column" gap="1">
        <Text weight={read ? 'regular' : 'bold'}>{payload.title}</Text>
        <Text variant="body-small" color="secondary">
          {payload.severity} · {payload.topic} · {origin} · {utc(created)} ·{' '}
          {read ? 'read' : 'unread'}
          {saved && ' · saved'}
        </Text>
      </Flex>
      <Flex gap="2">
        <Button
          size="small"
          variant="secondary"
          aria-label={`${read ? 'Mark as unread' : 'Mark as read'}: ${payload.title}`}
          onPress={() => props.onUpdate([id], { read: !read })}
        >
          {read ? 'Mark as unread' : 'Mark as read'}
        </Button>
        <Button
          size="small"
          variant="secondary"
          aria-label={`${saved ? 'Remove from saved' : 'Save'}: ${payload.title}`}
          onPress={() => props.onUpdate([id], { saved: !saved })}
        >
          {saved ? 'Remove from saved' : 'Save'}
        </Button>
      </Flex>
    </Flex>
  );
}

const inboxPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Inbox',
    icon: <RiInboxLine />,
    routeRef: createRouteRef(),
    loader: async () => <InboxPage />,
  },
});

/** A plugin of its own that reads and updates the notifications of the user. */
export const inboxPlugin = createFrontendPlugin({
  pluginId: 'inbox',
  extensions: [inboxPage],
});
