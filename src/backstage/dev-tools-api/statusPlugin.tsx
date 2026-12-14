import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import type { DevToolsInfo, ExternalDependency } from '@backstage/plugin-devtools-common';
import type { TaskApiTasksResponse } from '@backstage/plugin-devtools-common/alpha';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiPulseLine } from '@remixicon/react';
import { useCallback, useEffect, useState } from 'react';
import { devToolsApiRef } from './devToolsApi';

interface Status {
  info?: DevToolsInfo;
  dependencies: ExternalDependency[];
  tasks: TaskApiTasksResponse[];
}

function StatusPage() {
  const devToolsApi = useApi(devToolsApiRef);
  const [status, setStatus] = useState<Status>();
  const [error, setError] = useState<string>();

  const load = useCallback(async () => {
    // Every method is a request to a backend. The tasks are the ones of one backend plugin.
    const [info, dependencies, { scheduledTasks }] = await Promise.all([
      devToolsApi.getInfo(),
      devToolsApi.getExternalDependencies(),
      devToolsApi.getScheduledTasksByPlugin('catalog'),
    ]);
    setStatus({ info, dependencies: dependencies ?? [], tasks: scheduledTasks ?? [] });
  }, [devToolsApi]);

  useEffect(() => {
    load().catch((reason) => setError(String(reason)));
  }, [load]);

  const change = async (task: TaskApiTasksResponse) => {
    const running = task.taskState?.status === 'running';
    try {
      // The methods return nothing about the task, the page asks for the list again.
      await (running
        ? devToolsApi.cancelScheduledTask(task.pluginId, task.taskId)
        : devToolsApi.triggerScheduledTask(task.pluginId, task.taskId));
      await load();
      setError(undefined);
    } catch (reason) {
      setError(String(reason));
    }
  };

  if (!status) return null;
  const { info, dependencies, tasks } = status;
  const unhealthy = dependencies.filter((dependency) => dependency.status !== 'Healthy');

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Text as="p" role="status" aria-label="Backend">
          Backstage {info?.backstageVersion} runs on Node.js {info?.nodeJsVersion}, with{' '}
          {info?.dependencies.length} Backstage packages.
        </Text>
        <Text as="p" role="status" aria-label="External dependencies">
          {unhealthy.length === 0
            ? `All ${dependencies.length} external dependencies are healthy.`
            : `${unhealthy.length} of ${dependencies.length} external dependencies are unhealthy: ` +
              unhealthy.map((dependency) => dependency.name).join(', ')}
        </Text>
        <Flex direction="column" gap="2" role="list" aria-label="Scheduled tasks of the catalog">
          {tasks.map((task) => (
            <Flex key={task.taskId} align="center" gap="3" role="listitem">
              <Text style={{ minWidth: '14rem' }}>
                {task.taskId}: {task.taskState?.status ?? 'unknown'}
              </Text>
              <Button
                size="small"
                variant="secondary"
                aria-label={`${task.taskState?.status === 'running' ? 'Cancel' : 'Run'} ${task.taskId}`}
                onPress={() => change(task)}
              >
                {task.taskState?.status === 'running' ? 'Cancel' : 'Run'}
              </Button>
            </Flex>
          ))}
        </Flex>
        {error && (
          <Text as="p" color="danger" role="alert">
            {error}
          </Text>
        )}
      </Flex>
    </Box>
  );
}

const statusPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Status',
    icon: <RiPulseLine />,
    routeRef: createRouteRef(),
    loader: async () => <StatusPage />,
  },
});

/** A plugin of its own that reads the DevTools API, next to the pages of the DevTools plugin. */
export const statusPlugin = createFrontendPlugin({
  pluginId: 'status',
  extensions: [statusPage],
});
