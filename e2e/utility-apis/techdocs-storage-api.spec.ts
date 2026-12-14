import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'techdocs-storage-api';
const TITLE = 'TechDocs storage API app';

test.describe('TechDocsStorageApi', () => {
  testPost(POST, { ref: 'techdocsStorageApiRef', id: 'plugin.techdocs.storageservice' });

  test('builds the documentation with a sync, and loads its pages', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);
    const load = app.getByRole('button', { name: 'Load page' });
    const sync = app.getByRole('button', { name: 'Sync' });
    const result = app.getByRole('status', { name: 'Result of the sync' });
    const loaded = app.getByRole('group', { name: 'Loaded page' });

    // The storage is empty before the first sync.
    await load.click();
    await expect(app.getByRole('alert')).toHaveText('NotFoundError: Page not found.');

    await sync.click();
    await expect(result).toHaveText('syncEntityDocs returned updated.');
    await expect(
      app.getByRole('list', { name: 'Log of the build' }).getByRole('listitem'),
    ).toHaveText([
      'Step 1 of 3: preparing the files of component:default/shop-api',
      'Step 2 of 3: generating 2 pages',
      'Step 3 of 3: publishing',
    ]);
    await sync.click();
    await expect(result).toHaveText('syncEntityDocs returned cached, there was nothing to build.');

    await load.click();
    await expect(loaded).toContainText('Headings: Shop API, Getting started, Getting help');
    await app.getByRole('textbox', { name: 'Path of the page' }).fill('deploy');
    await load.click();
    await expect(loaded).toContainText('Headings: Deployments, Rollbacks');
    await expect(loaded).toContainText(
      'Stylesheet in the page: ../assets/stylesheets/main.5d1c9e2a.min.css',
    );
    await expect(loaded).toContainText(
      /Stylesheet with getBaseUrl: http.*\/techdocs\/assets\/stylesheets\/main\.5d1c9e2a\.min\.css/,
    );
    await app.getByRole('textbox', { name: 'Path of the page' }).fill('missing');
    await load.click();
    await expect(app.getByRole('alert')).toHaveText('NotFoundError: Page not found.');

    await app.getByRole('button', { name: 'Show the backend' }).click();
    const backend = app.getByRole('group', { name: 'Backend' });
    await expect(backend).toContainText(/getStorageUrl: http.*\/api\/techdocs\/static\/docs/);
    await expect(backend).toContainText('getBuilder: local');
  });

  test('the reader starts the build itself, and shows the page after it', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await navigate(app, 'Docs');
    await app.getByRole('link', { name: 'Shop API' }).first().click();
    await expect(app.getByText(/Documentation is accessed for the first time/)).toBeVisible();
    await expect(app.getByRole('heading', { name: 'Getting started' })).toBeVisible();

    // The reader built the documentation, a sync has nothing to do.
    await navigate(app, 'Storage');
    await app.getByRole('button', { name: 'Sync' }).click();
    await expect(app.getByRole('status', { name: 'Result of the sync' })).toContainText('cached');
  });
});
