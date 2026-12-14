import {
  ApiBlueprint,
  AppRootElementBlueprint,
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
  useRouteRef,
} from '@backstage/frontend-plugin-api';
import { Box, ButtonLink, Flex, Text } from '@backstage/ui';
import { RiFileListLine, RiShipLine } from '@remixicon/react';
import { useSyncExternalStore } from 'react';
import { createStartupLog, startupLogApiRef } from './startupLog';

const shipsRouteRef = createRouteRef();

/**
 * An element at the root of the app. The app renders it while the user signs in, and keeps
 * it after that: it sees both sides of the lifecycle.
 */
function StartupStatus() {
  const lifecycleApi = useApi(coreApis.internal.appLifecycle);
  // Both methods fit `useSyncExternalStore`: the component renders again when the app is
  // finalized.
  const finalized = useSyncExternalStore(lifecycleApi.subscribe, lifecycleApi.isFinalized);
  // What a plugin uses: the hook follows the lifecycle by itself. It has no link while the
  // pages of the app don't exist, and one after that.
  const shipsLink = useRouteRef(shipsRouteRef);
  // The first use creates the log, here that is before the sign-in.
  const logApi = useApi(startupLogApiRef);
  const entries = useSyncExternalStore(logApi.subscribe, logApi.getEntries);

  return (
    <Flex
      align="center"
      gap="3"
      px="4"
      py="2"
      style={{ borderBottom: '1px solid var(--bui-border-1)', minHeight: '3rem' }}
    >
      <Text as="p" role="status" aria-label="Lifecycle">
        {finalized ? 'The app is finalized.' : 'The app is starting.'}
      </Text>
      <Text as="p" color="secondary">
        Entries in the log: {entries.length}
      </Text>
      {shipsLink ? (
        <ButtonLink href={shipsLink()} size="small" variant="secondary">
          Go to the ships
        </ButtonLink>
      ) : (
        <Text as="p" color="secondary">
          There is no route to the ships yet.
        </Text>
      )}
    </Flex>
  );
}

function LogPage() {
  const lifecycleApi = useApi(coreApis.internal.appLifecycle);
  const logApi = useApi(startupLogApiRef);
  const entries = useSyncExternalStore(logApi.subscribe, logApi.getEntries);

  return (
    <Box p="4">
      <Flex direction="column" gap="3">
        <Text as="p">
          A page only exists in a finalized app, for this page <code>isFinalized()</code> returns{' '}
          <code>{String(lifecycleApi.isFinalized())}</code>.
        </Text>
        <Flex direction="column" gap="1" role="list" aria-label="Startup log">
          {entries.map((entry) => (
            <Text key={entry} as="p" role="listitem">
              {entry}
            </Text>
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}

function ShipsPage() {
  return (
    <Box p="4">
      <Text as="p">Three ships are in the harbor.</Text>
    </Box>
  );
}

/** Another utility API gets the lifecycle as a dependency of its factory. */
const startupLogApi = ApiBlueprint.make({
  params: (defineParams) =>
    defineParams({
      api: startupLogApiRef,
      deps: { lifecycleApi: coreApis.internal.appLifecycle },
      factory: ({ lifecycleApi }) => createStartupLog(lifecycleApi),
    }),
});

const startupStatus = AppRootElementBlueprint.make({
  name: 'status',
  params: {
    element: <StartupStatus />,
  },
});

const logPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Log',
    icon: <RiFileListLine />,
    routeRef: createRouteRef(),
    loader: async () => <LogPage />,
  },
});

const shipsPage = PageBlueprint.make({
  name: 'ships',
  params: {
    path: '/ships',
    title: 'Ships',
    icon: <RiShipLine />,
    routeRef: shipsRouteRef,
    loader: async () => <ShipsPage />,
  },
});

export const startupPlugin = createFrontendPlugin({
  pluginId: 'startup',
  extensions: [startupLogApi, startupStatus, logPage, shipsPage],
});
