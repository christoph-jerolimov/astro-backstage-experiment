import type { Entity } from '@backstage/catalog-model';
import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
  type BackstageUserIdentity,
  type ProfileInfo,
} from '@backstage/frontend-plugin-api';
import {
  catalogApiRef,
  EntityInfoCard,
  EntityRefLink,
  useEntity,
  useEntityOwnership,
} from '@backstage/plugin-catalog-react';
import { EntityCardBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiBriefcaseLine } from '@remixicon/react';
import { useEffect, useState } from 'react';

/** Who the user is, and what the user owns. All of it comes from two APIs. */
function useMyWork() {
  const identityApi = useApi(coreApis.identity);
  const catalogApi = useApi(catalogApiRef);
  const [work, setWork] = useState<{
    profile: ProfileInfo;
    identity: BackstageUserIdentity;
    owned: Entity[];
  }>();

  useEffect(() => {
    let active = true;
    (async () => {
      // The profile is what the auth provider knows: a name, an address, a picture.
      const profile = await identityApi.getProfileInfo();
      // The identity is who the user is in Backstage.
      const identity = await identityApi.getBackstageIdentity();
      // The user owns an entity when the owner is one of `ownershipEntityRefs`. That is the
      // user, and the groups of the user. The catalog filters by a list of values.
      const { items } = await catalogApi.getEntities({
        filter: { kind: 'Component', 'relations.ownedBy': identity.ownershipEntityRefs },
      });
      if (active) setWork({ profile, identity, owned: items });
    })();
    return () => {
      active = false;
    };
  }, [identityApi, catalogApi]);

  return work;
}

function MyWorkPage() {
  const work = useMyWork();
  const fetchApi = useApi(coreApis.fetch);
  const [answer, setAnswer] = useState<string>();

  // The fetch API adds the token of the user to requests to the backend. The plugin never
  // touches the token. `plugin://my-work` is the address of the backend of this plugin.
  const askBackend = async () => {
    const response = await fetchApi.fetch('plugin://my-work/me');
    setAnswer(`${response.status}: ${await response.text()}`);
  };

  if (!work) return null;
  const { profile, identity, owned } = work;
  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <Text as="h1" variant="title-small">
          Hello, {profile.displayName}
        </Text>
        <Text as="p">
          You are {identity.userEntityRef}, and you own what one of these owns:{' '}
          {identity.ownershipEntityRefs.join(', ')}.
        </Text>
        <Flex direction="column" gap="2" role="list" aria-label="Your components">
          {owned.map((entity) => (
            <Box key={entity.metadata.name} role="listitem">
              <EntityRefLink entityRef={entity} />
            </Box>
          ))}
        </Flex>
        {owned.length === 0 && <Text as="p">You own no components.</Text>}
        <Button variant="secondary" onPress={askBackend}>
          Ask the backend who I am
        </Button>
        {answer && (
          <Text as="p" role="status">
            The backend answered with {answer}
          </Text>
        )}
      </Flex>
    </Box>
  );
}

function YoursCard() {
  const { entity } = useEntity();
  // The hook asks the identity API once, and returns a function that checks an entity.
  const { loading, isOwnedEntity } = useEntityOwnership();
  if (loading) return null;
  return (
    <EntityInfoCard title="Yours?">
      <Text as="p">
        {isOwnedEntity(entity) ? 'You or your team own this.' : 'Another team owns this.'}
      </Text>
    </EntityInfoCard>
  );
}

const rootRouteRef = createRouteRef();

export default createFrontendPlugin({
  pluginId: 'my-work',
  title: 'My work',
  icon: <RiBriefcaseLine />,
  routes: { root: rootRouteRef },
  extensions: [
    PageBlueprint.make({
      params: { path: '/my-work', routeRef: rootRouteRef, loader: async () => <MyWorkPage /> },
    }),
    EntityCardBlueprint.make({
      name: 'yours',
      params: {
        type: 'info',
        filter: { kind: 'component' },
        loader: async () => <YoursCard />,
      },
    }),
  ],
});
