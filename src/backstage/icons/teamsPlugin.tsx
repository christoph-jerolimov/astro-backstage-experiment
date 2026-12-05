import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Text } from '@backstage/ui';
import { RiApps2Line, RiQuestionLine, RiTeamLine } from '@remixicon/react';

/** Data like this could come from a backend: it can name an icon, but not import one. */
const teams = [
  { name: 'Design', icon: 'team:design' },
  { name: 'Platform', icon: 'team:platform' },
  { name: 'Data', icon: 'team:data' },
  { name: 'Security', icon: 'team:security' },
];

function TeamsPage() {
  const iconsApi = useApi(coreApis.icons);
  return (
    <Box p="4">
      <Flex direction="column" gap="2" role="list" aria-label="Teams">
        {teams.map((team) => {
          const icon = iconsApi.icon(team.icon);
          return (
            <Flex key={team.name} gap="2" align="center" role="listitem">
              {/* No bundle has an icon for the security team. */}
              {icon ?? <RiQuestionLine />}
              <Text>{team.name}</Text>
              <Text color="secondary">
                <code>{team.icon}</code> {icon ? '' : 'is not installed'}
              </Text>
            </Flex>
          );
        })}
      </Flex>
    </Box>
  );
}

function AllIconsPage() {
  const iconsApi = useApi(coreApis.icons);
  const keys = iconsApi.listIconKeys().sort();
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Text as="p" role="status">
          The app has {keys.length} icons.
        </Text>
        <div
          role="list"
          aria-label="Icons"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(11rem, 1fr))',
            gap: 'var(--bui-space-2)',
          }}
        >
          {keys.map((key) => (
            <Flex key={key} gap="2" align="center" role="listitem" style={{ fontSize: '1.5rem' }}>
              {iconsApi.icon(key)}
              <Text variant="body-small">
                <code>{key}</code>
              </Text>
            </Flex>
          ))}
        </div>
      </Flex>
    </Box>
  );
}

const teamsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Teams',
    icon: <RiTeamLine />,
    routeRef: createRouteRef(),
    loader: async () => <TeamsPage />,
  },
});

const allIconsPage = PageBlueprint.make({
  name: 'all',
  params: {
    path: '/all',
    title: 'All icons',
    icon: <RiApps2Line />,
    routeRef: createRouteRef(),
    loader: async () => <AllIconsPage />,
  },
});

export const teamsPlugin = createFrontendPlugin({
  pluginId: 'teams',
  extensions: [teamsPage, allIconsPage],
});
