import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  SubPageBlueprint,
  useAppLocation,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Switch, Text, TextField } from '@backstage/ui';
import { RiSettings3Line } from '@remixicon/react';
import { useState } from 'react';

/** Shows where the app is, every sub-page has a path of its own below the path of its page. */
export function CurrentPath() {
  const { pathname } = useAppLocation();
  return (
    <Text as="p" color="secondary">
      This tab is the sub-page at <code>{pathname}</code>.
    </Text>
  );
}

function ProfileSettings() {
  const [name, setName] = useState('Ada');
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <TextField label="Display name" value={name} onChange={setName} />
        <CurrentPath />
      </Flex>
    </Box>
  );
}

function NotificationSettings() {
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Switch label="Failed builds" defaultSelected />
        <Switch label="New comments" />
        <CurrentPath />
      </Flex>
    </Box>
  );
}

/**
 * A page without a `loader`: it has no content of its own. It renders its sub-pages as tabs in
 * its header, and opens the first one when the app navigates to the page itself.
 */
const settingsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Settings',
    icon: <RiSettings3Line />,
    routeRef: createRouteRef(),
  },
});

/** Sub-pages attach to the page of their own plugin by default. */
const profileSubPage = SubPageBlueprint.make({
  name: 'profile',
  params: {
    // Relative to the path of the page.
    path: 'profile',
    title: 'Profile',
    loader: async () => <ProfileSettings />,
  },
});

const notificationsSubPage = SubPageBlueprint.make({
  name: 'notifications',
  params: {
    path: 'notifications',
    title: 'Notifications',
    loader: async () => <NotificationSettings />,
  },
});

export const settingsPlugin = createFrontendPlugin({
  pluginId: 'settings',
  extensions: [settingsPage, profileSubPage, notificationsSubPage],
});
