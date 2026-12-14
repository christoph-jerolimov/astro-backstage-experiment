import type { ObjectsByEntityResponse } from '@backstage/plugin-kubernetes-common';

/** What the methods of the proxy API need to find a pod. */
export interface PodRef {
  clusterName: string;
  namespace: string;
  podName: string;
  containerName: string;
}

/** The pods of all clusters in an answer of the Kubernetes API. */
export function listPods(response: ObjectsByEntityResponse): PodRef[] {
  return response.items.flatMap(({ cluster, resources }) =>
    resources
      .filter((group) => group.type === 'pods')
      .flatMap((group) => group.resources)
      .map((pod) => ({
        clusterName: cluster.name,
        namespace: pod.metadata?.namespace ?? 'default',
        podName: pod.metadata?.name ?? '',
        containerName: pod.spec?.containers[0]?.name ?? '',
      })),
  );
}

/**
 * Gives pods another name and ID: `names` has the new name for the old one. This is what a
 * deployment does after a pod is gone, it starts the same pod again with a new name.
 */
export function renamePods(
  response: ObjectsByEntityResponse,
  names: ReadonlyMap<string, string>,
): ObjectsByEntityResponse {
  const rename = <T extends { metadata?: { name?: string; uid?: string } }>(object: T): T => {
    const name = names.get(object.metadata?.name ?? '');
    return name
      ? { ...object, metadata: { ...object.metadata, name, uid: `pod-${name}` } }
      : object;
  };
  return {
    items: response.items.map((item) => ({
      ...item,
      resources: item.resources.map((group) =>
        group.type === 'pods' ? { ...group, resources: group.resources.map(rename) } : group,
      ),
      podMetrics: item.podMetrics.map((metrics) => ({ ...metrics, pod: rename(metrics.pod) })),
    })),
  };
}
