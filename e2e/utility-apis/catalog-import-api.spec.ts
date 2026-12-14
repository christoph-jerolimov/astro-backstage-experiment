import { expect, test, type Locator, type Page } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'catalog-import-api';
const TITLE = 'Import API app';
const HOST = 'https://git.example.com';

test.describe('CatalogImportApi', () => {
  testPost(POST, { ref: 'catalogImportApiRef', id: 'plugin.catalog-import.service' });

  async function analyze(page: Page, app: Locator, address: string) {
    await app.getByRole('button', { name: /Address/ }).click();
    await page.getByRole('option', { name: address, exact: true }).click();
    await app.getByRole('button', { name: 'Analyze' }).click();
  }

  test('analyzes files and reports what it can not import', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);
    const analysis = app.getByRole('status', { name: 'Analysis' });

    await app.getByRole('button', { name: 'Analyze' }).click();
    await expect(analysis).toHaveText(
      'Catalog files: 1. Entities: 2. Files that the catalog reads already: 0.',
    );
    await expect(app.getByLabel('Result of analyzeUrl')).toContainText('"type": "locations"');
    await expect(app.getByRole('button', { name: 'Prepare pull request' })).toHaveCount(0);

    await analyze(page, app, `${HOST}/shop/shop-frontend/blob/main/catalog-info.yaml`);
    await expect(analysis).toHaveText(
      'Catalog files: 1. Entities: 1. Files that the catalog reads already: 1.',
    );

    await analyze(page, app, `${HOST}/shop/newsletter/blob/main/catalog-info.yaml`);
    await expect(app.getByRole('alert')).toContainText('owner');
    await expect(analysis).toHaveCount(0);

    await analyze(page, app, `${HOST}/nothing`);
    await expect(app.getByRole('alert')).toContainText('This URL was not recognized');
  });

  test('opens a pull request for a repository without a catalog file', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await analyze(page, app, `${HOST}/shop/recommendations`);
    await expect(app.getByRole('status', { name: 'Analysis' })).toHaveText(
      'A github repository without a catalog file. Suggested entities: recommendations.',
    );

    await app.getByRole('button', { name: 'Prepare pull request' }).click();
    await expect(app.getByRole('status', { name: 'Pull request', exact: true })).toHaveText(
      'Add catalog-info.yaml config file',
    );
    await expect(app.getByLabel('File of the pull request')).toContainText('owner: team-backend');

    await app.getByRole('button', { name: 'Open pull request' }).click();
    await expect(app.getByRole('status', { name: 'Opened pull request' })).toHaveText(
      `Opened ${HOST}/shop/recommendations/pull/1. After the merge, the file is at ${HOST}/shop/recommendations/blob/main/catalog-info.yaml.`,
    );
  });

  test('the import page of the plugin uses the same API', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await navigate(app, 'Register Existing Component');
    await app.getByRole('textbox', { name: /URL/ }).fill(`${HOST}/shop/recommendations`);
    await app.getByRole('button', { name: 'Analyze' }).click();
    // The preview of the pull request has the title that preparePullRequest answers.
    await expect(
      app.getByRole('heading', { name: 'Add catalog-info.yaml config file' }),
    ).toBeVisible();
    await expect(app.getByRole('button', { name: 'Create PR' })).toBeVisible();
  });
});
