import { expect, test, type Locator } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'toast-api';

test.describe('ToastApi', () => {
  testPost(POST, { ref: 'coreApis.toast', id: 'core.toast' });

  /** A toast of the app, by a part of its text. */
  const toast = (app: Locator, text: string) =>
    app.getByRole('alertdialog').filter({ hasText: text });

  test('posts toasts with a status, a description, a link and a timeout', async ({ page }) => {
    const app = await openApp(page, POST, 'Toast API app');
    const choose = async (label: RegExp, option: string) => {
      await app.getByRole('button', { name: label }).click();
      await page.getByRole('option', { name: option, exact: true }).click();
    };

    // The toast of the form as it is goes away on its own.
    await app.getByRole('button', { name: 'Post' }).click();
    const saved = toast(app, 'The order is saved');
    await expect(saved).toHaveAttribute('data-status', 'success');
    await expect(saved).toBeHidden({ timeout: 10_000 });

    await app.getByRole('textbox', { name: 'Title' }).fill('The order was not saved');
    await app.getByRole('textbox', { name: 'Description' }).fill('The name is taken.');
    await choose(/Status/, 'danger');
    await choose(/Timeout/, 'stays');
    await app.getByRole('switch', { name: 'With a link' }).click({ force: true });
    await app.getByRole('button', { name: 'Post' }).click();

    const failed = toast(app, 'The order was not saved');
    await expect(failed).toHaveAttribute('data-status', 'danger');
    await expect(failed).toContainText('The name is taken.');
    await expect(failed.getByRole('link', { name: 'The documentation' })).toHaveAttribute(
      'href',
      'https://backstage.io/docs',
    );

    // A toast without a timeout waits for its close button.
    await failed.getByRole('button').click();
    await expect(failed).toBeHidden();
  });

  test('the plugin closes the toast of an upload itself', async ({ page }) => {
    const app = await openApp(page, POST, 'Toast API app');

    await app.getByRole('button', { name: 'Start an upload' }).click();
    await expect(toast(app, 'Uploading report.pdf')).toHaveAttribute('data-status', 'info');
    await expect(app.getByRole('button', { name: 'Start an upload' })).toBeDisabled();

    await app.getByRole('button', { name: 'Finish the upload' }).click();
    await expect(toast(app, 'Uploading report.pdf')).toBeHidden();
    await expect(toast(app, 'report.pdf is uploaded')).toHaveAttribute('data-status', 'success');
  });
});
