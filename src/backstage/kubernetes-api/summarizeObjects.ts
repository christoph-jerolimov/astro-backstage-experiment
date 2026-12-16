import type { ObjectsByEntityResponse } from '@backstage/plugin-kubernetes-common';

/** What one cluster answered: its objects by type, its pods and its errors. */
export interface ClusterSummary {
  name: string;
  /** The number of objects of every type, like `3 pods`. */
  objects: string[];
  pods: { name: string; image: string; state: string }[];
  errors: string[];
}

type ContainerStatus = {
  image?: string;
  state?: { waiting?: { reason?: string }; terminated?: { reason?: string } };
};

/** The state of the first container: the reason why it waits or ended, or `Running`. */
function stateOf(status?: ContainerStatus): string {
  return status?.state?.waiting?.reason ?? status?.state?.terminated?.reason ?? 'Running';
}

/**
 * Makes the answer of the Kubernetes API small enough for a list. The answer has one item
 * for every cluster. A cluster that fails has `errors`, the call itself does not fail.
 */
export function summarizeObjects(response: ObjectsByEntityResponse): ClusterSummary[] {
  return response.items.map(({ cluster, resources, errors }) => ({
    name: cluster.title ?? cluster.name,
    objects: resources.map(({ type, resources: objects }) => `${objects.length} ${type}`),
    pods: resources
      .filter((group) => group.type === 'pods')
      .flatMap((group) => group.resources)
      .map((pod) => ({
        name: pod.metadata?.name ?? '',
        image: pod.status?.containerStatuses?.[0]?.image ?? '',
        state: stateOf(pod.status?.containerStatuses?.[0]),
      })),
    errors: errors.map((error) =>
      'message' in error
        ? `${error.errorType}: ${error.message}`
        : `${error.errorType} ${error.statusCode ?? ''} ${error.resourcePath ?? ''}`.trim(),
    ),
  }));
}
