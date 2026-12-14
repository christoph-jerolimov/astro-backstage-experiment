import { expect, test, type Locator } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'scaffolder-form-fields-api';
const TITLE = 'Form fields API app';
const REF = 'formFieldsApiRef';
const ID = 'plugin.scaffolder.form-fields-loader';

/** Opens the form of the template, and tries to leave its step with a name. */
async function reviewName(app: Locator, name: string) {
  await navigate(app, 'Create');
  await app.getByText('Choose', { exact: true }).click();
  await app.getByRole('textbox', { name: /Name/ }).fill(name);
  await app.getByRole('button', { name: 'Review' }).click();
}

test.describe('ScaffolderFormFieldsApi', () => {
  testPost(POST, { ref: REF, id: ID });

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
