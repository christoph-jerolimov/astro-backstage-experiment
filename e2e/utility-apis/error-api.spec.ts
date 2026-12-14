import { expect, test, type Locator } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'error-api';

test.describe('ErrorApi', () => {
  testPost(POST, { ref: 'coreApis.error', id: 'core.error' });

  const heard = (app: Locator) =>
    app.getByRole('list', { name: 'What error$() delivered' }).getByRole('listitem');
  /** The messages that the app shows at the bottom of the window. */
  const toasts = (app: Locator) => app.getByRole('alertdialog');
  const post = (app: Locator) => app.getByRole('button', { name: 'Post the error' }).click();

  test('the app shows a posted error, a hidden one only reaches the listeners', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Error API app');
    await expect(app.getByRole('status')).toHaveText('No error so far.');

    await post(app);
    await expect(toasts(app)).toHaveCount(1);
    await expect(toasts(app)).toContainText('The export failed');
    await expect(heard(app)).toHaveText(['Error: The export failed']);

    await app.getByRole('textbox', { name: 'Message' }).fill('The page showed this one');
    await app.getByText('Hidden', { exact: true }).click();
    await post(app);
    await expect(heard(app)).toHaveText([
      'Error: The export failed',
      'Error: The page showed this one (hidden)',
    ]);
    await expect(toasts(app)).toHaveCount(1);
  });

  test('a module replaces the error API: a title, and no message for an AbortError', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Error API app');
    await page
      .getByRole('group', { name: 'Error API' })
      .getByRole('button', { name: 'A module' })
      .click();
    await expect(app.getByRole('status')).toHaveText('No error so far.');

    await post(app);
    await expect(toasts(app)).toHaveCount(1);
    await expect(toasts(app)).toContainText('Something went wrong');
    await expect(toasts(app)).toContainText('The export failed');

    await app.getByRole('button', { name: /Name/ }).click();
    await page.getByRole('option', { name: 'AbortError', exact: true }).click();
    await app.getByRole('textbox', { name: 'Message' }).fill('The request was cancelled');
    await post(app);
    await expect(heard(app)).toHaveText([
      'Error: The export failed',
      'AbortError: The request was cancelled (hidden)',
    ]);
    await expect(toasts(app)).toHaveCount(1);
  });
});
