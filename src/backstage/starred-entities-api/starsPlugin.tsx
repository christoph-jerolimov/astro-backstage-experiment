import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import {
  EntityRefLink,
  starredEntitiesApiRef,
  useStarredEntities,
} from '@backstage/plugin-catalog-react';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiStarFill, RiStarLine } from '@remixicon/react';
import { useEffect, useMemo, useState } from 'react';
import { STARRED_BUCKET, STARRED_KEY } from './memoryStorageModule';
import { removeAllStars } from './stars';

const entityRefs = [
  'component:default/shop-frontend',
  'component:default/shop-api',
  'component:default/invoice-worker',
  'group:default/team-web',
  'group:default/team-backend',
];

function StarsPage() {
  // The hook subscribes to the API and renders again when a star changes, on any page.
  const { starredEntities, isStarredEntity, toggleStarredEntity } = useStarredEntities();
  // Outside of a component, or for more than one toggle, the API itself.
  const starredEntitiesApi = useApi(starredEntitiesApiRef);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="2" role="list" aria-label="Entities">
          {entityRefs.map((entityRef) => (
            <Flex key={entityRef} gap="3" align="center" role="listitem">
              <Button
                size="small"
                variant="secondary"
                aria-pressed={isStarredEntity(entityRef)}
                iconStart={isStarredEntity(entityRef) ? <RiStarFill /> : <RiStarLine />}
                onPress={() => toggleStarredEntity(entityRef)}
              >
                {isStarredEntity(entityRef) ? 'Starred' : 'Star'}
              </Button>
              <EntityRefLink entityRef={entityRef} />
            </Flex>
          ))}
        </Flex>
        <Flex gap="3" align="center">
          <Text role="status" aria-label="Number of stars">
            {starredEntities.size} starred
          </Text>
          <Button
            size="small"
            variant="secondary"
            isDisabled={starredEntities.size === 0}
            onPress={() => removeAllStars(starredEntitiesApi)}
          >
            Remove all stars
          </Button>
        </Flex>
        <StoredStars />
      </Flex>
    </Box>
  );
}

/** What the starred entities API of the catalog plugin has written to the storage API. */
function StoredStars() {
  const storageApi = useApi(coreApis.storage);
  // `forBucket` returns a new object on every call.
  const bucket = useMemo(() => storageApi.forBucket(STARRED_BUCKET), [storageApi]);
  const [value, setValue] = useState(() => bucket.snapshot(STARRED_KEY).value);

  useEffect(() => {
    const subscription = bucket
      .observe$(STARRED_KEY)
      .subscribe((snapshot) => setValue(snapshot.value));
    return () => subscription.unsubscribe();
  }, [bucket]);

  return (
    <Text as="p" role="status" aria-label="Storage">
      Storage, bucket <code>{STARRED_BUCKET}</code>, key <code>{STARRED_KEY}</code>:{' '}
      <code>{JSON.stringify(value)}</code>
    </Text>
  );
}

const starsPage = PageBlueprint.make({
  params: {
    path: '/stars',
    title: 'Stars',
    icon: <RiStarLine />,
    routeRef: createRouteRef(),
    loader: async () => <StarsPage />,
  },
});

export const starsPlugin = createFrontendPlugin({
  pluginId: 'stars',
  extensions: [starsPage],
});
