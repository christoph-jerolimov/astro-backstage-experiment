import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'kubernetes-cluster-link-formatter-api';
const TITLE = 'Cluster link formatter API app';

test.describe('KubernetesClusterLinkFormatterApi', () => {
  testPost(POST, {
    ref: 'kubernetesClusterLinkFormatterApiRef',
    id: 'plugin.kubernetes.cluster-link-formatter-service',
  });

  test('makes a link for every dashboard app and every kind of object', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);
    const row = (cluster: string) =>
      app.getByRole('list', { name: 'Links' }).getByRole('listitem', { name: cluster });

    await expect(app.getByRole('list', { name: 'Links' }).getByRole('listitem')).toHaveCount(9);
    await expect(row('on-premises')).toContainText('dashboard app standard');
    await expect(row('on-premises')).toContainText(
      'https://k8s.example.com/dashboard/#/deployment/shop/shop-api?namespace=shop',
    );
    await expect(row('openshift')).toContainText(
      'https://console.openshift.example.com/k8s/ns/shop/deployments/shop-api',
    );
    await expect(row('google')).toContainText('authuser=ada%40example.com');
    await expect(row('azure')).toContainText('https://portal.azure.com/#blade/');
    await expect(row('amazon')).toContainText('EKS formatter is not yet implemented');
    await expect(row('office')).toContainText(
      "Could not find Kubernetes dashboard app named 'shopview'",
    );
    await expect(row('laptop')).toContainText('No link');

    // A kind that a formatter has no page for gets a link to the workloads of the namespace.
    await app.getByRole('button', { name: /Object/ }).click();
    await page.getByRole('option', { name: 'ReplicaSet shop-api-7c9d8b6f5' }).click();
    await expect(row('on-premises')).toContainText(
      'https://k8s.example.com/dashboard/#/workloads?namespace=shop',
    );
    await expect(row('headlamp')).toContainText('replicasets%2Fshop%2Fshop-api-7c9d8b6f5');
  });

  test('a module replaces a formatter and adds one', async ({ page }) => {
    await openApp(page, POST, TITLE);
    await page.getByRole('button', { name: 'With the formatters of the app' }).click();
    const app = page.locator(`[data-backstage-app="${TITLE}"]`);
    const row = (cluster: string) =>
      app.getByRole('list', { name: 'Links' }).getByRole('listitem', { name: cluster });

    await expect(row('amazon')).toContainText(
      'https://eu-central-1.console.aws.amazon.com/eks/home?region=eu-central-1#/clusters/shop',
    );
    await expect(row('office')).toContainText(
      'https://shopview.example.com/deployment/shop/shop-api',
    );
    await expect(row('on-premises')).toContainText('#/deployment/shop/shop-api?namespace=shop');
  });
});
