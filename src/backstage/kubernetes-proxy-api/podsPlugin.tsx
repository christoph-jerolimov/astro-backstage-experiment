import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import { kubernetesApiRef, kubernetesProxyApiRef } from '@backstage/plugin-kubernetes-react';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiTerminalBoxLine } from '@remixicon/react';
import { useCallback, useEffect, useState } from 'react';
import { listPods, type PodRef } from './pods';

const ENTITY = 'component:default/shop-api';

type Answer = { title: string; lines: string[] } | { error: string };

function PodsPage() {
  const catalogApi = useApi(catalogApiRef);
  // The Kubernetes API finds the pods of the entity, the proxy API works with one of them.
  const kubernetesApi = useApi(kubernetesApiRef);
  const proxyApi = useApi(kubernetesProxyApiRef);
  const [pods, setPods] = useState<PodRef[]>([]);
  const [answer, setAnswer] = useState<Answer>();

  const loadPods = useCallback(async () => {
    const entity = await catalogApi.getEntityByRef(ENTITY);
    if (entity) {
      setPods(listPods(await kubernetesApi.getObjectsByEntity({ entity, auth: {} })));
    }
  }, [catalogApi, kubernetesApi]);

  useEffect(() => {
    loadPods();
  }, [loadPods]);

  /** Runs a call of the proxy API. Every method rejects for a response that is not OK. */
  const run = async (title: string, call: () => Promise<string[]>) => {
    try {
      setAnswer({ title, lines: await call() });
    } catch (error) {
      setAnswer({ error: String(error) });
    }
  };

  const logs = (pod: PodRef) =>
    run(`Logs of ${pod.podName}`, async () => {
      const { text } = await proxyApi.getPodLogs(pod);
      return text.split('\n');
    });

  const events = ({ clusterName, namespace, podName }: PodRef) =>
    run(`Events of ${podName}`, async () => {
      const list = await proxyApi.getEventsByInvolvedObjectName({
        clusterName,
        namespace,
        involvedObjectName: podName,
      });
      return list.map(
        (event) => `${event.type} ${event.reason}: ${event.message} (${event.count} times)`,
      );
    });

  const deletePod = ({ clusterName, namespace, podName }: PodRef) =>
    run(`Deleted ${podName}`, async () => {
      // The answer is the text that the cluster sent, here a status as JSON.
      const { text } = await proxyApi.deletePod({ clusterName, namespace, podName });
      await loadPods();
      return [text];
    });

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="2" role="list" aria-label="Pods">
          {pods.map((pod) => (
            <Flex key={pod.podName} gap="2" align="center" role="listitem" aria-label={pod.podName}>
              <Text style={{ flex: 1 }}>
                <code>{pod.podName}</code> on {pod.clusterName}
              </Text>
              <Button size="small" variant="secondary" onPress={() => logs(pod)}>
                Logs
              </Button>
              <Button size="small" variant="secondary" onPress={() => events(pod)}>
                Events
              </Button>
              <Button size="small" variant="secondary" onPress={() => deletePod(pod)}>
                Delete
              </Button>
            </Flex>
          ))}
        </Flex>
        {answer && 'error' in answer && (
          <Text as="p" color="danger" role="alert">
            {answer.error}
          </Text>
        )}
        {answer && 'lines' in answer && (
          <Flex direction="column" gap="1" role="region" aria-label="Answer">
            <Text as="h2" weight="bold">
              {answer.title}
            </Text>
            <pre style={{ margin: 0, fontSize: 12, whiteSpace: 'pre-wrap' }}>
              {answer.lines.join('\n')}
            </pre>
          </Flex>
        )}
      </Flex>
    </Box>
  );
}

const podsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Pods',
    icon: <RiTerminalBoxLine />,
    routeRef: createRouteRef(),
    loader: async () => <PodsPage />,
  },
});

export const podsPlugin = createFrontendPlugin({
  pluginId: 'pods',
  extensions: [podsPage],
});
