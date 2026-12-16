import type { ClusterAttributes } from '@backstage/plugin-kubernetes-common';
import type { KubernetesClusterLinkFormatterApi } from '@backstage/plugin-kubernetes-react';

/** The link to an object in the dashboard of one cluster, or why there is none. */
export interface ClusterLink {
  cluster: string;
  dashboardApp: string;
  link?: string;
  error?: string;
}

/** Asks the API for the link to one object on every cluster. */
export function formatLinks(
  api: KubernetesClusterLinkFormatterApi,
  clusters: ClusterAttributes[],
  { kind, object }: { kind: string; object: unknown },
): Promise<ClusterLink[]> {
  return Promise.all(
    clusters.map(async ({ name, dashboardApp, dashboardUrl, dashboardParameters }) => {
      const row = { cluster: name, dashboardApp: dashboardApp ?? 'standard' };
      try {
        // The result is `undefined` for a cluster without an address and parameters.
        const link = await api.formatClusterLink({
          dashboardApp,
          dashboardUrl,
          dashboardParameters,
          object,
          kind,
        });
        return { ...row, link };
      } catch (error) {
        // A formatter rejects when it misses something, or when no formatter has the name.
        return { ...row, error: error instanceof Error ? error.message : String(error) };
      }
    }),
  );
}
