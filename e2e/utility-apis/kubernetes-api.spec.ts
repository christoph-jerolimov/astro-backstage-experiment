import { expect, test } from '@playwright/test';
import { nav, openApp, testPost } from './helpers';

const POST = 'kubernetes-api';
const TITLE = 'Kubernetes API app';

test.describe('KubernetesApi', () => {
  testPost(POST, { ref: 'kubernetesApiRef', id: 'plugin.kubernetes.service' });

  test('lists the clusters and the objects of the entity with three methods', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await expect(app.getByRole('list', { name: 'Clusters' }).getByRole('listitem')).toHaveText([
      'production, auth provider serviceAccount',
      'staging, auth provider serviceAccount',
    ]);
    const production = app.getByRole('group', { name: 'Production' });
    await expect(production.getByRole('status')).toHaveText(
      '1 deployments, 1 replicasets, 3 pods, 1 services, 1 horizontalpodautoscalers',
    );
    await expect(production).toContainText('shop-api-7c9d8b6f5-k2xqv shop-api:1.8.0 Running');
    await expect(app.getByRole('group', { name: 'Staging' }).getByRole('status')).toHaveText(
      '1 deployments, 1 replicasets, 2 pods, 1 services',
    );

    const choose = async (method: string) => {
      await app.getByRole('button', { name: /Method/ }).click();
      await page.getByRole('option', { name: method, exact: true }).click();
    };
    await choose('getCustomObjectsByEntity');
    await expect(app.getByRole('status').first()).toHaveText('The answer has no clusters.');
    await choose('getWorkloadsByEntity');
    await expect(production.getByRole('status')).toContainText('3 pods');
  });

  test('sends requests to a cluster with proxy', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await app.getByRole('button', { name: 'Send' }).click();
    await expect(app.getByRole('status', { name: 'Status' })).toHaveText('200 OK');
    await expect(app.getByLabel('Body')).toContainText('Listening on port 8080');

    await app.getByRole('textbox', { name: 'Path' }).fill('/api/v1/namespaces');
    await app.getByRole('button', { name: 'Send' }).click();
    await expect(app.getByRole('status', { name: 'Status' })).toHaveText('404 Not Found');
  });

  test('shows the error of a cluster, and the same objects in the Kubernetes plugin', async ({
    page,
  }) => {
    await openApp(page, POST, TITLE);
    await page.getByRole('button', { name: 'A cluster does not answer' }).click();
    const app = page.locator(`[data-backstage-app="${TITLE}"]`);

    const staging = app.getByRole('group', { name: 'Staging' });
    await expect(staging.getByRole('status')).toHaveText('No objects');
    await expect(staging.getByRole('alert')).toContainText('FETCH_ERROR');
    await expect(app.getByRole('group', { name: 'Production' })).toContainText('3 pods');

    await nav(app).getByRole('link', { name: 'Catalog' }).click();
    await app.getByRole('link', { name: 'Shop API' }).click();
    await app.getByRole('main').getByRole('link', { name: 'Kubernetes' }).click();
    await expect(app.getByText('3 pods').first()).toBeVisible();
  });
});
