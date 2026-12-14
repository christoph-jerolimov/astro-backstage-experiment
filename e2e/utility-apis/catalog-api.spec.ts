import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'catalog-api';

test.describe('CatalogApi', () => {
  testPost(POST, { ref: 'catalogApiRef', id: 'plugin.catalog.service' });

  test('runs queries against the catalog in memory, next to the catalog plugin', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Catalog API app');
    const request = app.getByRole('region', { name: 'Request' });
    const response = app.getByRole('region', { name: 'Response' });
    const select = async (example: string) => {
      await app.getByRole('button', { name: /Example/ }).click();
      await page.getByRole('option', { name: example, exact: true }).click();
    };

    await expect(request).toContainText('catalogApi.getEntities({"filter":{"kind":"Component"');
    await expect(response).toContainText('"name": "shop-api"');
    await expect(response).toContainText('"name": "invoice-worker"');
    await expect(response).not.toContainText('shop-frontend');

    await select('What a team owns');
    await expect(request).toContainText('"relations.ownedBy":"group:default/team-backend"');
    await expect(response).toContainText('"lifecycle": "experimental"');

    await select('A page of a sorted list');
    await expect(response).toContainText('"totalItems": 3');
    await expect(response).toContainText('"nextCursor"');
    await expect(response).not.toContainText('shop-frontend');
    await app.getByRole('button', { name: 'Next page' }).click();
    await expect(request).toContainText('catalogApi.queryEntities({"cursor":');
    await expect(response).toContainText('"name": "shop-frontend"');
    await expect(response).toContainText('"prevCursor"');
    await expect(app.getByRole('button', { name: 'Next page' })).toBeHidden();

    await select('Entities by their refs');
    await expect(response).toContainText('"title": "Team Web"');
    await expect(response).toContainText('null');

    await select('The locations');
    await expect(request).toHaveText('catalogApi.getLocations()');
    await expect(app.getByRole('alert')).toHaveText('NotImplementedError: Method not implemented.');

    await navigate(app, 'Catalog');
    await expect(app.getByRole('link', { name: 'Shop frontend' })).toBeVisible();
  });
});
