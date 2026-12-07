import {
  ApiBlueprint,
  AppRootElementBlueprint,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
  useRouteRef,
} from '@backstage/frontend-plugin-api';
import { EntityInfoCard, useEntity } from '@backstage/plugin-catalog-react';
import { EntityCardBlueprint, EntityContentBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { Alert, Box, Flex, Link, Text } from '@backstage/ui';
import { RiRocketLine } from '@remixicon/react';
import { createReleasesApi, releasesApiRef, type Release } from './releasesApi';

/** Every part of the plugin shows the ID of the extension that it is. */
function ExtensionId({ id }: { id: string }) {
  return (
    <Text as="p" variant="body-small" color="secondary">
      Added by <code>{id}</code>
    </Text>
  );
}

function ReleaseList({ label, releases }: { label: string; releases: Release[] }) {
  return (
    <Flex direction="column" gap="2" role="list" aria-label={label}>
      {releases.map((release) => (
        <Text key={`${release.component} ${release.version}`} as="p" role="listitem">
          <strong>
            {release.component} {release.version}
          </strong>
          , {release.when}: {release.change}
        </Text>
      ))}
    </Flex>
  );
}

function ReleasesPage() {
  const releasesApi = useApi(releasesApiRef);
  return (
    <Box p="4">
      <Flex direction="column" gap="3">
        <ReleaseList label="All releases" releases={releasesApi.getReleases()} />
        <ExtensionId id="page:releases" />
      </Flex>
    </Box>
  );
}

function LatestReleaseCard() {
  // The entity of the page that the card is on.
  const { entity } = useEntity();
  const releasesApi = useApi(releasesApiRef);
  // The path of the page of this plugin. Without the page there is no path, and no link.
  const releasesLink = useRouteRef(rootRouteRef);
  const [latest] = releasesApi.getReleasesOf(entity.metadata.name);

  return (
    <EntityInfoCard title="Latest release">
      <Flex direction="column" gap="2">
        <Text as="p">
          {latest ? `${latest.version}, ${latest.when}: ${latest.change}` : 'No release so far.'}
        </Text>
        {releasesLink && <Link href={releasesLink()}>All releases</Link>}
        <ExtensionId id="entity-card:releases/latest" />
      </Flex>
    </EntityInfoCard>
  );
}

function ReleaseHistory() {
  const { entity } = useEntity();
  const releasesApi = useApi(releasesApiRef);
  return (
    <Flex direction="column" gap="3">
      <ReleaseList
        label={`Releases of ${entity.metadata.title ?? entity.metadata.name}`}
        releases={releasesApi.getReleasesOf(entity.metadata.name)}
      />
      <ExtensionId id="entity-content:releases/history" />
    </Flex>
  );
}

/** Rendered once, next to the layout of the app. It is on every page. */
function FreezeBanner() {
  const freeze = useApi(releasesApiRef).getFreeze();
  if (!freeze) {
    return null;
  }
  return (
    <Alert
      role="status"
      status="warning"
      icon
      title={`Release freeze until ${freeze}`}
      description={<ExtensionId id="app-root-element:releases/freeze" />}
    />
  );
}

// A route ref is the name of a route. The page gives it a path, links ask it for the path.
const rootRouteRef = createRouteRef();

/** A utility API: the part that nobody sees. The other extensions ask it for their data. */
const releasesApi = ApiBlueprint.make({
  params: (defineParams) =>
    defineParams({
      api: releasesApiRef,
      deps: {},
      factory: () => createReleasesApi(),
    }),
});

/** A page with a path of its own. The app adds an item for it to the navigation. */
const releasesPage = PageBlueprint.make({
  params: {
    path: '/releases',
    routeRef: rootRouteRef,
    loader: async () => <ReleasesPage />,
  },
});

/** A card for the overview of an entity. The catalog plugin shows it, this plugin owns it. */
const latestReleaseCard = EntityCardBlueprint.make({
  name: 'latest',
  params: {
    type: 'info',
    filter: { kind: 'component' },
    loader: async () => <LatestReleaseCard />,
  },
});

/** A tab on the page of an entity. */
const releaseHistory = EntityContentBlueprint.make({
  name: 'history',
  params: {
    path: '/releases',
    title: 'Releases',
    filter: { kind: 'component' },
    loader: async () => <ReleaseHistory />,
  },
});

/** An element at the root of the app. */
const freezeBanner = AppRootElementBlueprint.make({
  name: 'freeze',
  params: {
    element: <FreezeBanner />,
  },
});

/**
 * One plugin with five extensions, of five blueprints. The ID of the plugin is a part of the
 * ID of every extension, for example `entity-card:releases/latest`.
 */
export const releasesPlugin = createFrontendPlugin({
  pluginId: 'releases',
  title: 'Releases',
  icon: <RiRocketLine />,
  extensions: [releasesApi, releasesPage, latestReleaseCard, releaseHistory, freezeBanner],
  routes: { root: rootRouteRef },
});
