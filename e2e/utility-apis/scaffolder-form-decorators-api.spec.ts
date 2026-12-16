import { expect, test, type Locator } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'scaffolder-form-decorators-api';
const TITLE = 'Form decorators API app';
const REF = 'formDecoratorsApiRef';
const ID = 'plugin.scaffolder.form-decorators';

/** Runs the template of the app with the values that its form starts with. */
async function runTemplate(app: Locator) {
  await navigate(app, 'Create');
  await app.getByText('Choose', { exact: true }).click();
  await app.getByRole('button', { name: 'Review' }).click();
  await app.getByRole('button', { name: 'Create' }).click();
  await expect(app.getByRole('heading', { name: 'Request' })).toBeVisible();
}

test.describe('ScaffolderFormDecoratorsApi', () => {
  testPost(POST, { ref: REF, id: ID });

  test('lists the decorator of the API, and the scaffolder runs it', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await expect(app.getByRole('status')).toHaveText('The API returns 1 form decorator.');
    await expect(
      app
        .getByRole('table', { name: 'Form decorators' })
        .getByRole('row', { name: /requested-by/ }),
    ).toContainText('requested-byparametercore.identity');

    await runTemplate(app);
    await expect(app.getByText('Requested by user:default/guest', { exact: true })).toBeVisible();
  });

  test('has no decorator when its extension is turned off', async ({ page }) => {
    await openApp(page, POST, TITLE);
    await page.getByRole('button', { name: 'Decorator turned off' }).click();
    await expect(page.getByLabel('app-config.yaml')).toContainText(
      'scaffolder-form-decorator:scaffolder/requested-by: false',
    );

    const app = page.locator(`[data-backstage-app="${TITLE}"]`);
    await expect(app.getByRole('status')).toHaveText('The API returns 0 form decorators.');
    await expect(app.getByRole('table', { name: 'Form decorators' })).toHaveCount(0);

    // The template still runs, without the value of the decorator.
    await runTemplate(app);
    await expect(app.getByText('Failed to find form decorator requested-by')).toBeVisible();
    await expect(app.getByText('Requested by', { exact: true })).toBeVisible();
    await expect(app.getByText('user:default/guest')).toHaveCount(0);
  });
});
