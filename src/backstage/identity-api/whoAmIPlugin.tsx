import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
  type BackstageUserIdentity,
  type ProfileInfo,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiLogoutBoxRLine, RiUserLine } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { isOwnedBy } from './accounts';

/** What a catalog could have. The owner of a component is a user or a group. */
const components = [
  { name: 'Shop frontend', owner: 'group:default/team-web' },
  { name: 'Shop API', owner: 'group:default/team-backend' },
  { name: 'Notes of Ada', owner: 'user:default/ada' },
];

interface Answers {
  profile: ProfileInfo;
  identity: BackstageUserIdentity;
  credentials: { token?: string };
}

/** Asks the three methods that return something. All of them are asynchronous. */
function useAnswers(): Answers | undefined {
  const identityApi = useApi(coreApis.identity);
  const [answers, setAnswers] = useState<Answers>();

  useEffect(() => {
    let active = true;
    Promise.all([
      identityApi.getProfileInfo(),
      identityApi.getBackstageIdentity(),
      identityApi.getCredentials(),
    ]).then(([profile, identity, credentials]) => {
      if (active) setAnswers({ profile, identity, credentials });
    });
    return () => {
      active = false;
    };
  }, [identityApi]);

  return answers;
}

function Answer({ method, value }: { method: string; value: unknown }) {
  return (
    <figure aria-label={method} style={{ margin: 0 }}>
      <figcaption>
        <Text variant="body-small" color="secondary">
          <code>{method}</code>
        </Text>
      </figcaption>
      <pre style={{ margin: 0, fontSize: '0.8125rem', whiteSpace: 'pre-wrap' }}>
        {JSON.stringify(value, null, 2)}
      </pre>
    </figure>
  );
}

export function WhoAmIPage() {
  const identityApi = useApi(coreApis.identity);
  const answers = useAnswers();
  if (!answers) return null;
  const { profile, identity, credentials } = answers;

  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <Text as="p" variant="title-small" role="status">
          Hello, {profile.displayName ?? 'stranger'}
        </Text>
        <Answer method="getProfileInfo()" value={profile} />
        <Answer method="getBackstageIdentity()" value={identity} />
        <Answer method="getCredentials()" value={credentials} />
        <Flex direction="column" gap="1" role="list" aria-label="Components">
          {components.map((component) => (
            <Text key={component.name} as="p" role="listitem">
              {component.name}, of <code>{component.owner}</code>:{' '}
              {isOwnedBy(identity, component.owner) ? 'yours' : 'not yours'}
            </Text>
          ))}
        </Flex>
        <Button
          size="small"
          variant="secondary"
          iconStart={<RiLogoutBoxRLine />}
          onPress={() => identityApi.signOut()}
        >
          Sign out
        </Button>
      </Flex>
    </Box>
  );
}

const whoAmIPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Who am I',
    icon: <RiUserLine />,
    routeRef: createRouteRef(),
    loader: async () => <WhoAmIPage />,
  },
});

export const whoAmIPlugin = createFrontendPlugin({
  pluginId: 'who-am-i',
  extensions: [whoAmIPage],
});
