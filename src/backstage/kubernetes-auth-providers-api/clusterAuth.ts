import type { Entity } from '@backstage/catalog-model';
import type { KubernetesRequestBody } from '@backstage/plugin-kubernetes-common';
import type { KubernetesAuthProvidersApi } from '@backstage/plugin-kubernetes-react';

/** A cluster as `getClusters` of the Kubernetes API returns it. */
export interface Cluster {
  name: string;
  authProvider: string;
  oidcTokenProvider?: string;
}

/** The clusters of the app, one for every way to sign in. */
export const clusters: Cluster[] = [
  { name: 'production', authProvider: 'serviceAccount' },
  { name: 'warehouse', authProvider: 'aws' },
  { name: 'analytics', authProvider: 'google' },
  { name: 'office', authProvider: 'aks' },
  { name: 'partners', authProvider: 'oidc', oidcTokenProvider: 'okta' },
  { name: 'lab', authProvider: 'oidc', oidcTokenProvider: 'keycloak' },
];

/** The name of a provider for the API. A cluster with OIDC also says who makes the token. */
export function providerOf({ authProvider, oidcTokenProvider }: Cluster): string {
  return oidcTokenProvider ? `${authProvider}.${oidcTokenProvider}` : authProvider;
}

/** What the API has for one cluster: a token, nothing, or the error of the provider. */
export interface ClusterCredentials {
  cluster: string;
  provider: string;
  token?: string;
  error?: string;
}

/** Asks the API for the credentials of the user for every cluster. */
export function credentialsOf(
  api: KubernetesAuthProvidersApi,
  list: Cluster[],
): Promise<ClusterCredentials[]> {
  return Promise.all(
    list.map(async (cluster): Promise<ClusterCredentials> => {
      const row = { cluster: cluster.name, provider: providerOf(cluster) };
      try {
        const { token } = await api.getCredentials(row.provider);
        return { ...row, token };
      } catch (error) {
        return { ...row, error: error instanceof Error ? error.message : String(error) };
      }
    }),
  );
}

/**
 * Builds the body of a request for the objects of an entity. Every provider adds its token
 * to `auth`, once, also when many clusters use it. The Kubernetes plugin does the same.
 */
export async function decorateRequest(
  api: KubernetesAuthProvidersApi,
  list: Cluster[],
  entity: Entity,
): Promise<KubernetesRequestBody> {
  let requestBody: KubernetesRequestBody = { entity };
  for (const provider of new Set(list.map(providerOf))) {
    // Some providers change the body, some return a copy. Go on with the result.
    requestBody = await api.decorateRequestBodyForAuth(provider, requestBody);
  }
  return requestBody;
}
