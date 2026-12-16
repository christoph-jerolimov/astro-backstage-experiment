import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'alert-api';

test.describe('AlertApi', () => {
  testPost(POST, { ref: 'alertApiRef', id: 'core.alert' });

  test('posts an alert, the same message as a toast, and an error that becomes an alert', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Alert API app');
    const toasts = app.getByRole('alertdialog');
    const seen = app.getByRole('list', { name: 'Alerts from alert$()' }).getByRole('listitem');
    const forToastApi = app.getByRole('status', { name: 'The same message for the toast API' });
    const choose = async (label: RegExp, option: string) => {
      await app.getByRole('button', { name: label }).click();
      await page.getByRole('option', { name: option, exact: true }).click();
    };

    await expect(seen).toHaveCount(0);
    await expect(forToastApi).toHaveText(
      'toastApi.post({"title":"The export is done","status":"success"})',
    );

    await app.getByRole('button', { name: 'Post an alert' }).click();
    await expect(toasts.filter({ hasText: 'The export is done' })).toHaveAttribute(
      'data-status',
      'success',
    );
    await expect(seen).toHaveText([
      '{"message":"The export is done","severity":"success","display":"permanent"}',
    ]);

    await app.getByRole('textbox', { name: 'Message' }).fill('The export failed');
    await choose(/Severity/, 'error');
    await choose(/Display/, 'transient');
    await expect(forToastApi).toHaveText(
      'toastApi.post({"title":"The export failed","status":"danger","timeout":5000})',
    );
    await app.getByRole('button', { name: 'Post a toast' }).click();
    await expect(toasts.filter({ hasText: 'The export failed' })).toHaveAttribute(
      'data-status',
      'danger',
    );
    // A toast doesn't pass the alert API.
    await expect(seen).toHaveCount(1);

    await app.getByRole('button', { name: 'Post an error' }).click();
    await expect(toasts.filter({ hasText: 'The printer is on fire' })).toHaveAttribute(
      'data-status',
      'danger',
    );
    await expect(seen).toHaveText([
      /The export is done/,
      '{"message":"The printer is on fire","severity":"error"}',
    ]);
  });
});
