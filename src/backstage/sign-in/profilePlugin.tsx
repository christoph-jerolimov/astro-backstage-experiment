import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Text } from '@backstage/ui';
import { RiUserLine } from '@remixicon/react';
import { useEffect, useState } from 'react';

function ProfilePage() {
  const identityApi = useApi(coreApis.identity);
  const [user, setUser] = useState<{ displayName?: string; userEntityRef: string }>();

  useEffect(() => {
    let active = true;
    Promise.all([identityApi.getProfileInfo(), identityApi.getBackstageIdentity()]).then(
      ([profile, identity]) => {
        if (active) {
          setUser({ displayName: profile.displayName, userEntityRef: identity.userEntityRef });
        }
      },
    );
    return () => {
      active = false;
    };
  }, [identityApi]);

  if (!user) {
    return null;
  }
  return (
    <Box p="4">
      <Flex direction="column" gap="2">
        <Text as="p" variant="title-small" role="status">
          Welcome, {user.displayName}!
        </Text>
        <Text as="p" color="secondary">
          The app knows you as <code>{user.userEntityRef}</code>.
        </Text>
      </Flex>
    </Box>
  );
}

const profilePage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Profile',
    icon: <RiUserLine />,
    routeRef: createRouteRef(),
    loader: async () => <ProfilePage />,
  },
});

export const profilePlugin = createFrontendPlugin({
  pluginId: 'profile',
  extensions: [profilePage],
});
