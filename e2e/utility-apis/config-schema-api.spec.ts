import { expect, test, type Locator, type Page } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'config-schema-api';

async function select(page: Page, app: Locator, label: RegExp, option: string) {
  await app.getByRole('button', { name: label }).click();
  await page.getByRole('option', { name: option, exact: true }).click();
}

test.describe('ConfigSchemaApi', () => {
  testPost(POST, { ref: 'configSchemaApiRef', id: 'plugin.config-schema' });

  test('lists the keys of the schema, and gives another schema to both pages', async ({ page }) => {
    const app = await openApp(page, POST, 'Config schema API app');
    const status = app.getByRole('status');
    const keys = app.getByRole('rowheader');

    await expect(status).toHaveText('The schema has 5 keys with the visibility "all".');
    await expect(keys).toHaveText([
      'app.title',
      'app.baseUrl',
      'backend.baseUrl',
      'backend.database.client',
      'backend.database.password',
    ]);

    await select(page, app, /Visibility/, 'secret');
    await expect(keys).toHaveText(['backend.database.password']);

    await select(page, app, /Schema/, 'The app and the shop plugin');
    await expect(keys).toHaveText(['backend.database.password', 'shop.apiToken']);
    await select(page, app, /Visibility/, 'frontend');
    await expect(status).toHaveText('The schema has 7 keys with the visibility "frontend".');
    await expect(keys.last()).toHaveText('shop.products[].price');

    // The page of the config schema plugin has the same schema, from the same API.
    await navigate(app, 'Config schema');
    await expect(app.getByRole('heading', { name: 'Configuration Reference' })).toBeVisible();
    await expect(app.getByRole('heading', { name: 'shop.name' })).toBeVisible();
    await expect(app.getByText('The token for the API of the supplier.')).toBeVisible();

    await navigate(app, 'Keys');
    await expect(app.getByRole('button', { name: /Schema/ })).toContainText(
      'The app and the shop plugin',
    );
    await select(page, app, /Schema/, 'No schema');
    await expect(status).toHaveText('The API has no schema.');
    await navigate(app, 'Config schema');
    await expect(app.getByText('No configuration schema available')).toBeVisible();
  });
});
