import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'catalog-unprocessed-entities-api';
const TITLE = 'Unprocessed entities app';

test.describe('CatalogUnprocessedEntitiesApi', () => {
  testPost(POST, {
    ref: 'catalogUnprocessedEntitiesApiRef',
    id: 'plugin.catalog-unprocessed-entities.service',
  });

  test('the report and the page of the plugin read the same records', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);
    const failed = app.getByRole('list', { name: 'Failed entities' }).getByRole('listitem');

    await expect(app.getByRole('status')).toHaveText('Failed: 2. Pending: 2.');
    await expect(failed).toHaveCount(2);
    await expect(failed.first()).toContainText('component:default/shop-search');
    await expect(failed.first()).toContainText('"tags.0" is not valid');
    await expect(
      app.getByRole('list', { name: 'Pending entities' }).getByRole('listitem'),
    ).toHaveText([
      'component:default/recommendations waits for its processing.',
      'component:default/gift-cards waits for its processing.',
    ]);

    await navigate(app, 'Unprocessed Entities');
    await expect(
      app.getByRole('cell', { name: 'component:default/shop-search', exact: true }),
    ).toBeVisible();
    await expect(
      app.getByRole('cell', { name: 'component:default/newsletter', exact: true }),
    ).toBeVisible();
    await app.getByRole('tab', { name: 'Pending' }).click();
    await expect(
      app.getByRole('cell', { name: 'component:default/gift-cards', exact: true }),
    ).toBeVisible();
  });

  test('a delete removes the record on both pages', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await app.getByRole('button', { name: 'Delete component:default/newsletter' }).click();
    await expect(app.getByRole('status')).toHaveText('Failed: 1. Pending: 2.');

    await navigate(app, 'Unprocessed Entities');
    await expect(
      app.getByRole('cell', { name: 'component:default/shop-search', exact: true }),
    ).toBeVisible();
    await expect(
      app.getByRole('cell', { name: 'component:default/newsletter', exact: true }),
    ).toHaveCount(0);
  });

  test('the page of the plugin deletes with the same API', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await navigate(app, 'Unprocessed Entities');
    const row = app.getByRole('row').filter({ hasText: 'component:default/shop-search' });
    await row.getByRole('button', { name: 'delete' }).click();
    await page.getByRole('button', { name: 'Delete', exact: true }).click();
    await expect(
      page.getByText('Entity component:default/shop-search has been deleted'),
    ).toBeVisible();
    // The table of the plugin does not load again, the row stays until the page is opened again.
    await expect(row).toHaveCount(1);

    await navigate(app, 'Report');
    await expect(app.getByRole('status')).toHaveText('Failed: 1. Pending: 2.');
  });
});
