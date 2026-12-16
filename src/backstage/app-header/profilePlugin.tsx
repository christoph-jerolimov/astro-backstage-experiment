import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
  useAppNavigate,
  useRouteRef,
  type ProfileInfo,
} from '@backstage/frontend-plugin-api';
import {
  Avatar,
  Box,
  Button,
  Flex,
  Menu,
  MenuItem,
  MenuSeparator,
  MenuTrigger,
  Text,
} from '@backstage/ui';
import { RiLogoutBoxRLine, RiSettings3Line } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { HeaderItemBlueprint } from './HeaderItemBlueprint';

const settingsRouteRef = createRouteRef();

/** The profile of the signed-in user, from the identity API of the app. */
function useProfile(): ProfileInfo | undefined {
  const identityApi = useApi(coreApis.identity);
  const [profile, setProfile] = useState<ProfileInfo>();
  useEffect(() => {
    let active = true;
    identityApi.getProfileInfo().then((info) => active && setProfile(info));
    return () => {
      active = false;
    };
  }, [identityApi]);
  return profile;
}

/** The picture of the user. A press opens a menu with what belongs to the account. */
function ProfileMenu() {
  const identityApi = useApi(coreApis.identity);
  const profile = useProfile();
  const settingsLink = useRouteRef(settingsRouteRef);
  const navigate = useAppNavigate();

  if (!profile) {
    return null;
  }
  const name = profile.displayName ?? 'Guest';

  const onAction = (key: string | number) => {
    if (key === 'settings') navigate(settingsLink?.() ?? '/settings');
    if (key === 'sign-out') void identityApi.signOut();
  };

  return (
    <MenuTrigger>
      <Button variant="tertiary" size="small" aria-label={`Account of ${name}`}>
        <Avatar src={profile.picture ?? ''} name={name} size="small" purpose="decoration" />
      </Button>
      <Menu placement="bottom end" onAction={onAction}>
        <MenuItem id="settings" iconStart={<RiSettings3Line />}>
          Settings
        </MenuItem>
        <MenuSeparator />
        <MenuItem id="sign-out" iconStart={<RiLogoutBoxRLine />}>
          Sign out
        </MenuItem>
      </Menu>
    </MenuTrigger>
  );
}

function SettingsPage() {
  const profile = useProfile();
  return (
    <Box p="4">
      <Flex direction="column" gap="2">
        <Text as="p" role="status">
          You are signed in as {profile?.displayName}, {profile?.email}.
        </Text>
        <Text as="p" color="secondary">
          The link to this page is in the menu of the header.
        </Text>
      </Flex>
    </Box>
  );
}

/** A plugin for the account of the user: the menu in the header, and the page it links to. */
export const profilePlugin = createFrontendPlugin({
  pluginId: 'profile',
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/settings',
        title: 'Settings',
        icon: <RiSettings3Line />,
        routeRef: settingsRouteRef,
        loader: async () => <SettingsPage />,
      },
    }),
    HeaderItemBlueprint.make({
      params: {
        // `end` is the default position.
        loader: async () => <ProfileMenu />,
      },
    }),
  ],
});
