import type { Entity } from '@backstage/catalog-model';
import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import type { ObjectsByEntityResponse } from '@backstage/plugin-kubernetes-common';
import { kubernetesApiRef, type KubernetesApi } from '@backstage/plugin-kubernetes-react';
import { Box, Button, Flex, Select, Text, TextField } from '@backstage/ui';
import { RiShipLine } from '@remixicon/react';
import { useEffect, useState, type FormEvent } from 'react';
import { summarizeObjects, type ClusterSummary } from './summarizeObjects';

const ENTITY = 'component:default/shop-api';

/** The three methods that search the clusters for the objects of an entity. */
const methods = {
  getObjectsByEntity: (api: KubernetesApi, entity: Entity) =>
    // The clusters of this app need no credentials of the user, `auth` is empty.
    api.getObjectsByEntity({ entity, auth: {} }),
  getWorkloadsByEntity: (api: KubernetesApi, entity: Entity) =>
    api.getWorkloadsByEntity({ entity, auth: {} }),
  getCustomObjectsByEntity: (api: KubernetesApi, entity: Entity) =>
    api.getCustomObjectsByEntity({
      entity,
      auth: {},
      // Custom resources have no fixed list, the caller names them.
      customResources: [{ group: 'argoproj.io', apiVersion: 'v1alpha1', plural: 'rollouts' }],
    }),
} satisfies Record<
  string,
  (api: KubernetesApi, entity: Entity) => Promise<ObjectsByEntityResponse>
>;

type Method = keyof typeof methods;

function WorkloadsPage() {
  const kubernetesApi = useApi(kubernetesApiRef);
  const catalogApi = useApi(catalogApiRef);
  const [clusters, setClusters] = useState<{ name: string; authProvider: string }[]>([]);
  const [method, setMethod] = useState<Method>('getObjectsByEntity');
  const [summary, setSummary] = useState<ClusterSummary[]>();

  useEffect(() => {
    kubernetesApi.getClusters().then(setClusters);
  }, [kubernetesApi]);

  useEffect(() => {
    let active = true;
    (async () => {
      // The request has the whole entity. The backend reads its annotations.
      const entity = await catalogApi.getEntityByRef(ENTITY);
      if (!entity) return;
      const response = await methods[method](kubernetesApi, entity);
      if (active) setSummary(summarizeObjects(response));
    })();
    return () => {
      active = false;
    };
  }, [kubernetesApi, catalogApi, method]);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="1" role="list" aria-label="Clusters">
          {clusters.map((cluster) => (
            <Text key={cluster.name} as="p" role="listitem">
              {cluster.name}, auth provider <code>{cluster.authProvider}</code>
            </Text>
          ))}
        </Flex>
        <Select
          label="Method"
          size="small"
          options={Object.keys(methods).map((value) => ({ value, label: value }))}
          value={method}
          onChange={(value) => setMethod(value as Method)}
        />
        {summary && <Objects summary={summary} />}
        <ProxyForm clusters={clusters.map((cluster) => cluster.name)} />
      </Flex>
    </Box>
  );
}

function Objects({ summary }: { summary: ClusterSummary[] }) {
  if (summary.length === 0) {
    return (
      <Text as="p" role="status">
        The answer has no clusters.
      </Text>
    );
  }
  return (
    <Flex direction="column" gap="3">
      {summary.map((cluster) => (
        <Flex key={cluster.name} direction="column" gap="1" role="group" aria-label={cluster.name}>
          <Text as="h2" weight="bold">
            {cluster.name}
          </Text>
          <Text as="p" role="status">
            {cluster.objects.join(', ') || 'No objects'}
          </Text>
          {cluster.pods.map((pod) => (
            <Text key={pod.name} as="p" color="secondary">
              <code>{pod.name}</code> {pod.image.split('/').pop()} {pod.state}
            </Text>
          ))}
          {cluster.errors.map((error) => (
            <Text key={error} as="p" color="danger" role="alert">
              {error}
            </Text>
          ))}
        </Flex>
      ))}
    </Flex>
  );
}

/** Sends a request to the API of a cluster. The answer is a `Response`, as from `fetch`. */
function ProxyForm({ clusters }: { clusters: string[] }) {
  const kubernetesApi = useApi(kubernetesApiRef);
  const [clusterName, setClusterName] = useState('production');
  const [path, setPath] = useState(
    '/api/v1/namespaces/shop/pods/shop-api-7c9d8b6f5-k2xqv/log?container=shop-api',
  );
  const [answer, setAnswer] = useState<{ status: string; body: string }>();

  const send = async (event: FormEvent) => {
    event.preventDefault();
    const response = await kubernetesApi.proxy({ clusterName, path, init: { method: 'GET' } });
    // A status like 404 is not an error for `proxy`, the caller checks `ok`.
    setAnswer({
      status: `${response.status} ${response.ok ? 'OK' : response.statusText}`,
      body: await response.text(),
    });
  };

  return (
    <form onSubmit={send}>
      <Flex direction="column" gap="3">
        <Flex gap="3" align="end">
          <Box style={{ width: '10rem' }}>
            <Select
              label="Cluster"
              size="small"
              options={clusters.map((value) => ({ value, label: value }))}
              value={clusterName}
              onChange={(value) => setClusterName(String(value))}
            />
          </Box>
          <Box style={{ flex: 1 }}>
            <TextField label="Path" size="small" value={path} onChange={setPath} />
          </Box>
          <Button type="submit" size="small" variant="primary">
            Send
          </Button>
        </Flex>
        {answer && (
          <Flex direction="column" gap="1">
            <Text as="p" role="status" aria-label="Status">
              {answer.status}
            </Text>
            <pre aria-label="Body" style={{ margin: 0, fontSize: 12, overflowX: 'auto' }}>
              {answer.body}
            </pre>
          </Flex>
        )}
      </Flex>
    </form>
  );
}

const workloadsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Workloads',
    icon: <RiShipLine />,
    routeRef: createRouteRef(),
    loader: async () => <WorkloadsPage />,
  },
});

export const workloadsPlugin = createFrontendPlugin({
  pluginId: 'workloads',
  extensions: [workloadsPage],
});
