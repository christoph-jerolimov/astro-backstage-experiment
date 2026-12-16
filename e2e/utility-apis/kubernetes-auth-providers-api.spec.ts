import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'kubernetes-auth-providers-api';
const TITLE = 'Kubernetes auth providers API app';
const NO_KEYCLOAK = 'KubernetesAuthProviders has no oidcProvider configured for oidc.keycloak';

test.describe('KubernetesAuthProvidersApi', () => {
  testPost(POST, {
    ref: 'kubernetesAuthProvidersApiRef',
    id: 'plugin.kubernetes-auth-providers.service',
  });

  test('has credentials for the clusters where the user signs in', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);
    const row = (cluster: string) =>
      app.getByRole('list', { name: 'Clusters' }).getByRole('listitem', { name: cluster });

    await expect(row('production')).toContainText('auth provider serviceAccount');
    await expect(row('production')).toContainText('No token, the backend signs in');
    await expect(row('warehouse')).toContainText('No token, the backend signs in');
    await expect(row('analytics')).toContainText(
      'Google access token for https://www.googleapis.com/auth/cloud-platform.read-only',
    );
    await expect(row('office')).toContainText('Microsoft access token for');
    await expect(row('partners')).toContainText('auth provider oidc.okta');
    await expect(row('partners')).toContainText('Okta ID token');
    await expect(row('lab')).toContainText(NO_KEYCLOAK);

    // One provider without an auth API is enough: there is no request.
    await app.getByRole('button', { name: 'Decorate a request' }).click();
    await expect(app.getByRole('alert')).toContainText(NO_KEYCLOAK);
  });

  test('a module adds an OIDC provider, the request has all tokens', async ({ page }) => {
    await openApp(page, POST, TITLE);
    await page.getByRole('button', { name: 'With Keycloak', exact: true }).click();
    const app = page.locator(`[data-backstage-app="${TITLE}"]`);

    await expect(
      app.getByRole('list', { name: 'Clusters' }).getByRole('listitem', { name: 'lab' }),
    ).toContainText('Keycloak ID token');

    await app.getByRole('button', { name: 'Decorate a request' }).click();
    const auth = app.getByLabel('Auth of the request');
    await expect(auth).toContainText('"google": "Google access token for');
    await expect(auth).toContainText('"aks": "Microsoft access token for');
    await expect(auth).toContainText('"okta": "Okta ID token"');
    await expect(auth).toContainText('"keycloak": "Keycloak ID token"');
    await expect(app.getByRole('alert')).toHaveCount(0);
  });
});
