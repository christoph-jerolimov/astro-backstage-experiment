import { expect, test, type Locator } from '@playwright/test';
import { backstageAppsLoaded } from '../helpers';
import { navigate, openApp, OVERVIEW } from './helpers';

const POST = 'scaffolder-form-fields-api';
const TITLE = 'Form fields API app';
const REF = 'formFieldsApiRef';
const ID = 'plugin.scaffolder.form-fields-loader';
const SOURCE =
  'https://github.com/backstage/backstage/blob/master/plugins/scaffolder-react/src/next/api/types.ts';

/** Opens the form of the template, and tries to leave its step with a name. */
async function reviewName(app: Locator, name: string) {
  await navigate(app, 'Create');
  await app.getByText('Choose', { exact: true }).click();
  await app.getByRole('textbox', { name: /Name/ }).fill(name);
  await app.getByRole('button', { name: 'Review' }).click();
}

test.describe('ScaffolderFormFieldsApi', () => {
  // What `testPost` of the helpers tests, without the link to the API docs: the API is
  // `@alpha`, and backstage.io has no page for it. The first link of the facts is the source.
  test(`${POST} loads without errors and links back to the overview`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => {
      // The blog has no favicon, the browser logs the failed request as an error.
      const isFavicon = message.location().url.endsWith('/favicon.ico');
      if (message.type() === 'error' && !isFavicon) errors.push(message.text());
    });

    await page.goto(`/blog/${POST}/`);
    await backstageAppsLoaded(page);
    await expect(page.locator('pre.astro-code').first()).toBeVisible();
    expect(errors).toEqual([]);

    const table = page.getByRole('table', { name: 'Facts about the API' });
    await expect(table).toContainText(REF);
    await expect(table).toContainText(ID);
    await expect(table.getByRole('link').first()).toHaveAttribute('href', SOURCE);

    await page
      .getByRole('article')
      .getByRole('link', { name: 'the utility APIs of Backstage' })
      .click();
    await expect(page).toHaveURL(new RegExp(`/blog/${OVERVIEW}/$`));
  });

  test('lists the fields of the API, and the scaffolder uses them', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);
    const fields = app.getByRole('table', { name: 'Form fields' });

    await expect(app.getByRole('status')).toHaveText('The API returns 11 form fields.');
    await expect(fields.getByRole('row', { name: /ServiceName/ })).toContainText(
      'ServiceNamestringprefixyes',
    );
    await expect(
      fields.getByRole('rowheader', { name: 'EntityPicker', exact: true }),
    ).toBeVisible();

    await reviewName(app, 'Orders API');
    await expect(app.getByText(/example\/Orders API/)).toBeVisible();
    await expect(
      app.getByText('Use lowercase letters, digits and dashes.', { exact: true }),
    ).toBeVisible();
  });

  test('does not load a field whose extension is turned off', async ({ page }) => {
    await openApp(page, POST, TITLE);
    await page.getByRole('button', { name: 'Field turned off' }).click();
    await expect(page.getByLabel('app-config.yaml')).toContainText(
      'scaffolder-form-field:scaffolder/service-name: false',
    );

    const app = page.locator(`[data-backstage-app="${TITLE}"]`);
    await expect(app.getByRole('status')).toHaveText('The API returns 10 form fields.');
    await expect(app.getByRole('rowheader', { name: 'RepoUrlPicker' })).toBeVisible();
    await expect(app.getByRole('rowheader', { name: 'ServiceName' })).toHaveCount(0);

    // Without the field the property is a plain text field, with no check of the name.
    await reviewName(app, 'Orders API');
    await expect(app.getByRole('button', { name: 'Create' })).toBeVisible();
    await expect(app.getByText('Use lowercase letters, digits and dashes.')).toHaveCount(0);
  });
});
