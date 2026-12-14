import { expect, test } from '@playwright/test';
import { nav, openApp, testPost } from './helpers';

const POST = 'kubernetes-proxy-api';
const TITLE = 'Kubernetes proxy API app';
const CRASHING_POD = 'shop-api-5f6d7c8b9-x4j8l';

test.describe('KubernetesProxyApi', () => {
  testPost(POST, { ref: 'kubernetesProxyApiRef', id: 'plugin.kubernetes.proxy-service' });

  test('reads the logs and the events of a pod, and deletes a pod', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);
    const pods = app.getByRole('list', { name: 'Pods' }).getByRole('listitem');
    const answer = app.getByRole('region', { name: 'Answer' });
    await expect(pods).toHaveCount(6);

    const crashing = pods.filter({ hasText: CRASHING_POD });
    await expect(crashing).toContainText('on staging');
    await crashing.getByRole('button', { name: 'Logs' }).click();
    await expect(answer).toContainText(`Logs of ${CRASHING_POD}`);
    await expect(answer).toContainText('Error: the setting PAYMENTS_URL is missing');
    await crashing.getByRole('button', { name: 'Events' }).click();
    await expect(answer).toContainText(
      'Warning BackOff: Back-off restarting failed container shop-api (6 times)',
    );

    await pods
      .filter({ hasText: 'shop-api-7c9d8b6f5-p8w4n' })
      .getByRole('button', { name: 'Delete' })
      .click();
    await expect(answer).toContainText('Deleted shop-api-7c9d8b6f5-p8w4n');
    await expect(answer).toContainText('"reason":"Success"');
    await expect(pods).toHaveCount(6);
    await expect(pods.nth(1)).toContainText('shop-api-7c9d8b6f5-new01 on production');
    await expect(app.getByText('shop-api-7c9d8b6f5-p8w4n on production')).toHaveCount(0);
  });

  test('the Kubernetes plugin deletes a pod with the same API', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await nav(app).getByRole('link', { name: 'Catalog' }).click();
    await app.getByRole('link', { name: 'Shop API' }).click();
    await app.getByRole('main').getByRole('link', { name: 'Kubernetes' }).click();
    await app.getByRole('button', { name: /^Production\s*Cluster/ }).click();
    // The row of the deployment has buttons for details. The text with the pods has none.
    const deployment = app
      .getByRole('button')
      .filter({ has: page.getByRole('button', { name: /Deployment/ }) });
    await deployment.getByText('3 pods', { exact: true }).click();
    await app.getByRole('button', { name: /shop-api-7c9d8b6f5-k2xqv/ }).click();
    await page.getByRole('button', { name: 'Delete Pod' }).click();
    // The panel stays open until the plugin reads the cluster again. The test doesn't wait.
    await page.keyboard.press('Escape');

    await nav(app).getByRole('link', { name: 'Pods' }).click();
    const pods = app.getByRole('list', { name: 'Pods' }).getByRole('listitem');
    await expect(pods.first()).toContainText('shop-api-7c9d8b6f5-new01 on production');
  });
});
