import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useAppLocation,
  useAppNavigate,
  useAppSearchParams,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiDoorOpenLine, RiHome2Line } from '@remixicon/react';
import { HistoryPanel } from './HistoryPanel';
import { navigationLogApi } from './navigationLogApi';

/** The hooks are what most components need: they use the app history, and render again. */
function RoomsPage() {
  const { pathname } = useAppLocation();
  const [searchParams] = useAppSearchParams();
  const navigate = useAppNavigate();
  const floor = Number(searchParams.get('floor') ?? 1);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex gap="3" align="center">
          <Text role="status">
            Floor {floor} of {pathname}
          </Text>
          {/* A target that starts with `?` keeps the path. */}
          <Button size="small" variant="secondary" onPress={() => navigate(`?floor=${floor + 1}`)}>
            Go up
          </Button>
          <Button size="small" variant="tertiary" onPress={() => navigate('/')}>
            Leave
          </Button>
        </Flex>
        <HistoryPanel />
      </Flex>
    </Box>
  );
}

const startPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Start',
    icon: <RiHome2Line />,
    routeRef: createRouteRef(),
    loader: async () => (
      <Box p="4">
        <HistoryPanel />
      </Box>
    ),
  },
});

const roomsPage = PageBlueprint.make({
  name: 'rooms',
  params: {
    path: '/rooms',
    title: 'Rooms',
    icon: <RiDoorOpenLine />,
    routeRef: createRouteRef(),
    loader: async () => <RoomsPage />,
  },
});

export const roomsPlugin = createFrontendPlugin({
  pluginId: 'rooms',
  extensions: [startPage, roomsPage, navigationLogApi],
});
