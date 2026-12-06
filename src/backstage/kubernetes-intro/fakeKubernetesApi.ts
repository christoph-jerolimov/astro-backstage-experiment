import type { Entity } from '@backstage/catalog-model';
import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import type { ObjectsByEntityResponse } from '@backstage/plugin-kubernetes-common';
import { kubernetesApiRef, type KubernetesApi } from '@backstage/plugin-kubernetes-react';
import {
  clusterObjects,
  KUBERNETES_ID,
  podEvents,
  podLogs,
  type ClusterState,
} from './clusterData';

const clusters = [
  { name: 'production', authProvider: 'serviceAccount' },
  { name: 'staging', authProvider: 'serviceAccount' },
];

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });

/**
 * The API of the Kubernetes plugin, with answers from the browser. In a company this is a
 * client of the Kubernetes backend, and the backend asks the clusters.
 */
export class FakeKubernetesApi implements KubernetesApi {
  constructor(private readonly state: () => ClusterState) {}

  async getClusters() {
    return clusters;
  }

  async getCluster(clusterName: string) {
    return clusters.find((cluster) => cluster.name === clusterName);
  }

  /** The backend searches all clusters for objects with the label of the entity. */
  async getObjectsByEntity({ entity }: { entity: Entity }): Promise<ObjectsByEntityResponse> {
    const id = entity.metadata.annotations?.['backstage.io/kubernetes-id'];
    if (id !== KUBERNETES_ID) {
      return { items: [] };
    }
    return clusterObjects(this.state());
  }

  async getWorkloadsByEntity(request: { entity: Entity }) {
    return this.getObjectsByEntity(request);
  }

  async getCustomObjectsByEntity(): Promise<ObjectsByEntityResponse> {
    return { items: [] };
  }

  /** Logs and events are requests to the API of a cluster, sent through the backend. */
  async proxy({ path }: { clusterName: string; path: string }): Promise<Response> {
    const logs = path.match(/\/pods\/([^/?]+)\/log/);
    if (logs) {
      return new Response(podLogs(logs[1]));
    }
    const events = path.match(/\/events\?fieldSelector=involvedObject\.name=([^&]+)/);
    if (events) {
      return json({ kind: 'EventList', items: podEvents(events[1]) });
    }
    return new Response('Not found', { status: 404, statusText: 'Not Found' });
  }
}

/** A module for the Kubernetes plugin that replaces its API. */
export function fakeKubernetesModule(state: () => ClusterState) {
  return createFrontendModule({
    pluginId: 'kubernetes',
    extensions: [
      ApiBlueprint.make({
        params: (defineParams) =>
          defineParams({
            api: kubernetesApiRef,
            deps: {},
            factory: () => new FakeKubernetesApi(state),
          }),
      }),
    ],
  });
}
