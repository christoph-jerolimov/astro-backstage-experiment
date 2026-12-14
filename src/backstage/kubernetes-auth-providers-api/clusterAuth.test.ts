import { KubernetesAuthProviders } from '@backstage/plugin-kubernetes-react';
import { describe, expect, it } from 'vitest';
import { clusters, credentialsOf, decorateRequest } from './clusterAuth';
import { MemoryAuth } from './memoryAuth';

const entity = {
  apiVersion: 'backstage.io/v1alpha1',
  kind: 'Component',
  metadata: { name: 'shop-api' },
};

const providers = (oidcProviders: Record<string, MemoryAuth>) =>
  new KubernetesAuthProviders({
    googleAuthApi: new MemoryAuth('Google'),
    microsoftAuthApi: new MemoryAuth('Microsoft'),
    oidcProviders,
  });

const withoutKeycloak = providers({ okta: new MemoryAuth('Okta') });
const withKeycloak = providers({
  okta: new MemoryAuth('Okta'),
  keycloak: new MemoryAuth('Keycloak'),
});

describe('the auth providers of Kubernetes', () => {
  it('have a token for the clusters where the user signs in', async () => {
    expect(await credentialsOf(withoutKeycloak, clusters)).toEqual([
      { cluster: 'production', provider: 'serviceAccount', token: undefined },
      { cluster: 'warehouse', provider: 'aws', token: undefined },
      {
        cluster: 'analytics',
        provider: 'google',
        token: 'Google access token for https://www.googleapis.com/auth/cloud-platform.read-only',
      },
      {
        cluster: 'office',
        provider: 'aks',
        token: 'Microsoft access token for 6dae42f8-4368-4678-94ff-3960e28e3630/user.read',
      },
      { cluster: 'partners', provider: 'oidc.okta', token: 'Okta ID token' },
      {
        cluster: 'lab',
        provider: 'oidc.keycloak',
        error: 'KubernetesAuthProviders has no oidcProvider configured for oidc.keycloak',
      },
    ]);
  });

  it('add their tokens to the body of a request', async () => {
    const body = await decorateRequest(withKeycloak, clusters, entity);

    expect(body).toEqual({
      entity,
      auth: {
        google: 'Google access token for https://www.googleapis.com/auth/cloud-platform.read-only',
        aks: 'Microsoft access token for 6dae42f8-4368-4678-94ff-3960e28e3630/user.read',
        oidc: { okta: 'Okta ID token', keycloak: 'Keycloak ID token' },
      },
    });
  });

  it('reject for a provider that the app does not have', async () => {
    await expect(decorateRequest(withoutKeycloak, clusters, entity)).rejects.toThrow(
      'KubernetesAuthProviders has no oidcProvider configured for oidc.keycloak',
    );
    await expect(withKeycloak.getCredentials('kubeconfig')).rejects.toThrow(
      'authProvider "kubeconfig" has no KubernetesAuthProvider defined for it',
    );
    // Clusters where the backend signs in add nothing.
    await expect(decorateRequest(withoutKeycloak, clusters.slice(0, 2), entity)).resolves.toEqual({
      entity,
    });
  });
});
