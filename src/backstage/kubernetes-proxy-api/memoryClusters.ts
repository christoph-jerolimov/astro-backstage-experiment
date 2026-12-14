import type { Entity } from '@backstage/catalog-model';
import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { kubernetesApiRef } from '@backstage/plugin-kubernetes-react';
import { clusterObjects } from '../kubernetes-intro/clusterData';
import { FakeKubernetesApi } from '../kubernetes-intro/fakeKubernetesApi';
import { listPods, renamePods } from './pods';

const status = (code: number, reason: string, message: string) =>
  new Response(JSON.stringify({ kind: 'Status', code, reason, message }), {
    status: code,
    statusText: reason.replace(/([a-z])([A-Z])/g, '$1 $2'),
    headers: { 'Content-Type': 'application/json' },
  });

/**
 * The clusters of the post about Kubernetes, with pods that can be deleted. A deleted pod
 * comes back with a new name, as it does in a deployment. All of it is kept in memory.
 */
export class MemoryClusters extends FakeKubernetesApi {
  /** The new name of every pod of the first answer that was deleted. */
  private readonly names = new Map<string, string>();
  private started = 0;

  constructor() {
    super(() => 'crashing');
  }

  async getObjectsByEntity(request: { entity: Entity }) {
    return renamePods(await super.getObjectsByEntity(request), this.names);
  }

  /** The name that a pod had in the first answer, if the cluster has the pod now. */
  private firstName(clusterName: string, podName: string): string | undefined {
    if (this.names.has(podName)) {
      return undefined;
    }
    const firstName = [...this.names].find(([, name]) => name === podName)?.[0] ?? podName;
    return listPods(clusterObjects('crashing')).find(
      (pod) => pod.clusterName === clusterName && pod.podName === firstName,
    )?.podName;
  }

  async proxy(options: {
    clusterName: string;
    path: string;
    init?: RequestInit;
  }): Promise<Response> {
    const podName = options.path.match(/\/pods\/([^/?]+)/)?.[1];
    const name = options.path.match(/involvedObject\.name=([^&]+)/)?.[1] ?? podName;
    if (!name) {
      return super.proxy(options);
    }
    const firstName = this.firstName(options.clusterName, name);
    if (!firstName) {
      // A cluster has no error for the events of a pod that is gone, it has no events.
      return podName
        ? status(404, 'NotFound', `pods "${name}" not found`)
        : new Response(JSON.stringify({ kind: 'EventList', items: [] }));
    }
    if (podName && options.init?.method === 'DELETE') {
      // Kubernetes gives a new pod a random name. A counter keeps the app the same on every run.
      this.started += 1;
      const hash = firstName.split('-').slice(0, -1).join('-');
      this.names.set(firstName, `${hash}-new${String(this.started).padStart(2, '0')}`);
      return status(200, 'Success', `pod "${name}" deleted`);
    }
    // Logs and events are the ones of the first pod, with the name of the pod of now.
    const response = await super.proxy({
      ...options,
      path: options.path.replace(name, firstName),
    });
    const body = (await response.text()).replaceAll(firstName, name);
    return new Response(body, { status: response.status, headers: response.headers });
  }
}

/**
 * A module for the Kubernetes plugin that replaces the Kubernetes API. The proxy API stays
 * the one of the plugin: it sends all its requests with `proxy` of this class.
 */
export const memoryClustersModule = createFrontendModule({
  pluginId: 'kubernetes',
  extensions: [
    ApiBlueprint.make({
      params: (defineParams) =>
        defineParams({
          api: kubernetesApiRef,
          deps: {},
          factory: () => new MemoryClusters(),
        }),
    }),
  ],
});
