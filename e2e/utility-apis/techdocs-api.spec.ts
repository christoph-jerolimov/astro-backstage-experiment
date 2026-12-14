import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'techdocs-api';

test.describe('TechDocsApi', () => {
  testPost(POST, { ref: 'techdocsApiRef', id: 'plugin.techdocs.service' });

  test('shows the metadata of an entity, and the reader uses the same', async ({ page }) => {
    const app = await openApp(page, POST, 'TechDocs API app');
    const site = app.getByRole('group', { name: 'getTechDocsMetadata' });
    const entity = app.getByRole('group', { name: 'getEntityMetadata' });

    await expect(site).toContainText('Name of the documentation: Shop API');
    await expect(site).toContainText('Description: Products, carts and orders.');
    await expect(entity).toContainText('Owner: group:default/team-backend');
    await expect(entity).toContainText('Lifecycle: production');
    await expect(entity).toContainText('Source of the documentation: dir:.');

    // An entity without documentation: both methods fail.
    await app.getByRole('button', { name: /Entity/ }).click();
    await page.getByRole('option', { name: 'component:default/invoice-worker' }).click();
    await expect(app.getByRole('alert')).toHaveText(
      'There is no documentation for component:default/invoice-worker',
    );
    await expect(site).toHaveCount(0);
    await expect(entity).toHaveCount(0);

    await app.getByRole('button', { name: 'Ask for a cookie' }).click();
    await expect(app.getByRole('status')).toContainText(/set a cookie that expires at \d{4}-/);

    // The reader of TechDocs shows the answers of the same methods in its header.
    await navigate(app, 'Docs');
    await app.getByRole('link', { name: 'Shop API' }).first().click();
    await expect(app.getByRole('heading', { name: 'Shop API', level: 2 })).toBeVisible();
    await expect(app.getByText('Lifecycle:')).toBeVisible();
    await expect(app.getByRole('link', { name: 'Team Backend' })).toBeVisible();
  });
});
