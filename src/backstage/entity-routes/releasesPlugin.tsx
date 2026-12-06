import { ReactRouterV6PageRouter } from '@backstage/frontend-adapter-react-router-v6';
import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  createSubRouteRef,
  PageBlueprint,
  useApi,
  useAppLocation,
  useRouteRef,
  useRouteRefParams,
} from '@backstage/frontend-plugin-api';
import { entityRouteRef, useEntity } from '@backstage/plugin-catalog-react';
import { EntityCardBlueprint, EntityContentBlueprint } from '@backstage/plugin-catalog-react/alpha';
import { Box, Card, CardBody, CardHeader, Flex, Link, Text } from '@backstage/ui';
import { RiPriceTag3Line } from '@remixicon/react';
import { Route, Routes } from 'react-router-dom';

interface Release {
  version: string;
  notes: string;
  /** A release of another component that this release needs. */
  needs?: { name: string; version: string };
}

const components = [
  { name: 'shop-frontend', title: 'Shop frontend' },
  { name: 'shop-api', title: 'Shop API' },
];

/** The releases of the components, the newest first. */
const releases: Record<string, Release[]> = {
  'shop-frontend': [
    { version: 'v128', notes: 'A faster cart.', needs: { name: 'shop-api', version: 'v42' } },
    { version: 'v127', notes: 'New product pages.' },
  ],
  'shop-api': [
    { version: 'v42', notes: 'Carts keep their items for a week.' },
    { version: 'v41', notes: 'Orders with invoices.' },
  ],
};

// The address of the tab. Its path is below the path of the entity page, which has the
// parameters of the entity: /catalog/:namespace/:kind/:name/releases
const releasesRouteRef = createRouteRef();

// An address inside the tab, with a parameter of its own.
const releaseRouteRef = createSubRouteRef({ parent: releasesRouteRef, path: '/:version' });

const latestRouteRef = createRouteRef();

/** Shows the path of the app. An embedded app has no address bar. */
function Where() {
  const { pathname } = useAppLocation();
  return (
    <Text as="p" color="secondary" role="status">
      The app is at <code>{pathname}</code>.
    </Text>
  );
}

/**
 * Makes the path of a release of any component, from any place in the app.
 *
 * `useRouteRef` takes the parameters of the entity page from the location of the app. That is
 * only possible on an entity page, and the link is to the entity of that page. For another
 * entity, the route is resolved as if the app were on the page of that entity.
 */
function useReleasePath() {
  const routeResolution = useApi(coreApis.routeResolution);
  const entityLink = useRouteRef(entityRouteRef);
  return (name: string, version: string) => {
    const entityPath = entityLink?.({ kind: 'component', namespace: 'default', name });
    const releaseLink = routeResolution.resolve(releaseRouteRef, { sourcePath: entityPath });
    return releaseLink?.({ version }) ?? '/';
  };
}

/** A card on the overview of an entity, with a link into the tab. */
function LatestReleaseCard() {
  const { entity } = useEntity();
  const [latest] = releases[entity.metadata.name] ?? [];
  // On an entity page, the hook is enough: the link is to the tab of this entity.
  const releaseLink = useRouteRef(releaseRouteRef);
  return (
    <Card>
      <CardHeader>Latest release</CardHeader>
      <CardBody>
        <Flex direction="column" gap="2" align="start">
          {latest ? (
            <Link href={releaseLink?.({ version: latest.version }) ?? '/'}>
              Release {latest.version}
            </Link>
          ) : (
            <Text as="p">No releases.</Text>
          )}
          <Where />
        </Flex>
      </CardBody>
    </Card>
  );
}

/** The tab. It gets all paths below its own, and renders routes for them. */
function ReleasesContent() {
  const { entity } = useEntity();
  const releaseLink = useRouteRef(releaseRouteRef);
  return (
    <Flex direction="column" gap="4">
      <Flex gap="4" role="list" aria-label="Releases">
        {(releases[entity.metadata.name] ?? []).map((release) => (
          <Box key={release.version} role="listitem">
            <Link href={releaseLink?.({ version: release.version }) ?? '/'}>{release.version}</Link>
          </Box>
        ))}
      </Flex>
      {/* The adapter starts below the path of the tab, so the routes are relative to the tab. */}
      <ReactRouterV6PageRouter>
        <Routes>
          <Route path="/" element={<Text as="p">Choose a release.</Text>} />
          <Route path={releaseRouteRef.path} element={<ReleaseDetails />} />
        </Routes>
      </ReactRouterV6PageRouter>
      <Where />
    </Flex>
  );
}

function ReleaseDetails() {
  const { entity } = useEntity();
  // The parameter of the sub-route. The entity comes from `useEntity`, not from the path.
  const { version } = useRouteRefParams(releaseRouteRef);
  const release = (releases[entity.metadata.name] ?? []).find(
    (candidate) => candidate.version === version,
  );
  const releasesLink = useRouteRef(releasesRouteRef);
  const releasePath = useReleasePath();
  const needs = release?.needs;
  return (
    <Flex direction="column" gap="2" align="start">
      <Text as="p">
        {release
          ? `${release.version} of ${entity.metadata.title}: ${release.notes}`
          : `No release ${version}`}
      </Text>
      {needs && (
        // A link to the same tab of another entity.
        <Link href={releasePath(needs.name, needs.version)}>
          It needs {needs.version} of {needs.name}
        </Link>
      )}
      <Link href={releasesLink?.() ?? '/'}>All releases</Link>
    </Flex>
  );
}

/** A page outside the catalog, with links into the tabs of entities. */
function LatestReleasesPage() {
  const releasePath = useReleasePath();
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="2" role="list" aria-label="Latest releases">
          {components.map(({ name, title }) => (
            <Box key={name} role="listitem">
              <Link href={releasePath(name, releases[name][0].version)}>
                {title} {releases[name][0].version}
              </Link>
            </Box>
          ))}
        </Flex>
        <Where />
      </Flex>
    </Box>
  );
}

const releasesContent = EntityContentBlueprint.make({
  params: {
    // The part of the path after the path of the entity page.
    path: '/releases',
    title: 'Releases',
    // With a route ref, the tab has an address.
    routeRef: releasesRouteRef,
    filter: { kind: 'component' },
    loader: async () => <ReleasesContent />,
  },
});

const latestReleaseCard = EntityCardBlueprint.make({
  name: 'latest',
  params: {
    filter: { kind: 'component' },
    loader: async () => <LatestReleaseCard />,
  },
});

const latestReleasesPage = PageBlueprint.make({
  params: {
    path: '/latest-releases',
    title: 'Latest releases',
    icon: <RiPriceTag3Line />,
    routeRef: latestRouteRef,
    loader: async () => <LatestReleasesPage />,
  },
});

export const releasesPlugin = createFrontendPlugin({
  pluginId: 'releases',
  routes: { root: latestRouteRef, releases: releasesRouteRef, release: releaseRouteRef },
  extensions: [releasesContent, latestReleaseCard, latestReleasesPage],
});
