import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'dialog-api';

test.describe('DialogApi', () => {
  testPost(POST, { ref: 'coreApis.dialog', id: 'core.dialog.v2' });

  test('asks for a confirmation and for a name, and gives the result to the page', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Dialog API app');
    const files = app.getByRole('list', { name: 'Files' }).getByRole('listitem');
    const result = app.getByRole('status');
    // The app renders a dialog at the end of the page, not in the box of the app.
    const dialog = page.getByRole('dialog');

    await expect(result).toHaveText('No dialog was closed so far.');
    await expect(files).toHaveCount(3);

    await app.getByRole('button', { name: 'Delete ideas' }).click();
    await expect(dialog.getByRole('heading', { name: 'Delete ideas?' })).toBeVisible();
    await dialog.getByRole('button', { name: 'Cancel' }).click();
    await expect(dialog).toBeHidden();
    await expect(result).toHaveText('The result of the last dialog: false');
    await expect(files).toHaveCount(3);

    await app.getByRole('button', { name: 'Delete ideas' }).click();
    await dialog.getByRole('button', { name: 'Delete' }).click();
    await expect(result).toHaveText('The result of the last dialog: true');
    await expect(files).toHaveText([/^budget/, /^minutes/]);

    await app.getByRole('button', { name: 'Rename budget' }).click();
    await expect(dialog.getByRole('textbox', { name: 'Name' })).toHaveValue('budget');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(result).toHaveText('The result of the last dialog: undefined');

    // The dialog stays open for a name that is taken.
    await app.getByRole('button', { name: 'Rename budget' }).click();
    await dialog.getByRole('textbox', { name: 'Name' }).fill('minutes');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(dialog.getByRole('alert')).toHaveText('minutes exists already.');
    await dialog.getByRole('textbox', { name: 'Name' }).fill('costs');
    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(result).toHaveText('The result of the last dialog: "costs"');
    await expect(files).toHaveText([/^costs/, /^minutes/]);
  });

  test('a dialog with two steps has one result', async ({ page }) => {
    const app = await openApp(page, POST, 'Dialog API app');
    const dialog = page.getByRole('dialog');

    await app.getByRole('button', { name: 'New file' }).click();
    await expect(dialog.getByRole('heading', { name: 'New file, step 1 of 2' })).toBeVisible();
    await dialog.getByRole('textbox', { name: 'Name' }).fill('plans');
    await dialog.getByRole('button', { name: 'Next' }).click();

    await expect(dialog.getByRole('heading', { name: 'New file, step 2 of 2' })).toBeVisible();
    await expect(app.getByRole('status')).toHaveText('No dialog was closed so far.');
    // The input of a radio of Backstage UI is hidden, its label takes the click.
    await dialog.getByText('A table').click();
    await expect(dialog.getByRole('radio', { name: 'A table' })).toBeChecked();
    await dialog.getByRole('button', { name: 'Create' }).click();

    await expect(dialog).toBeHidden();
    await expect(app.getByRole('status')).toHaveText(
      'The result of the last dialog: {"name":"plans","kind":"table"}',
    );
    await expect(
      app.getByRole('list', { name: 'Files' }).getByRole('listitem').last(),
    ).toContainText('planstable');
  });
});
