import { expect, test } from '@playwright/test';
import { navigate, testPost } from './helpers';

const POST = 'app-lifecycle-api';

test.describe('AppLifecycleApi', () => {
  testPost(POST, { ref: 'coreApis.internal.appLifecycle', id: 'core.app-lifecycle' });

  test('is finalized after the sign-in, and the route to a page exists from then on', async ({
    page,
  }) => {
    await page.goto(`/blog/${POST}/`);
    const app = page.locator('[data-backstage-app="App lifecycle API app"]');
    const lifecycle = app.getByRole('status', { name: 'Lifecycle' });

    // Before the sign-in the app has its root elements, and no pages.
    await expect(lifecycle).toHaveText('The app is starting.');
    await expect(app.getByText('Entries in the log: 1')).toBeVisible();
    await expect(app.getByText('There is no route to the ships yet.')).toBeVisible();
    await expect(app.getByRole('link', { name: 'Go to the ships' })).toHaveCount(0);

    await app.getByRole('textbox', { name: 'Your name' }).fill('Ada');
    await app.getByRole('button', { name: 'Sign in' }).click();

    await expect(lifecycle).toHaveText('The app is finalized.');
    await expect(app.getByText('Entries in the log: 2')).toBeVisible();
    await expect(app.getByText('for this page isFinalized() returns true')).toBeVisible();
    await expect(app.getByRole('list', { name: 'Startup log' }).getByRole('listitem')).toHaveText([
      'The log starts: isFinalized() returns false',
      'The listener runs: isFinalized() returns true',
    ]);

    await app.getByRole('link', { name: 'Go to the ships' }).click();
    await expect(app.getByText('Three ships are in the harbor.')).toBeVisible();
    await expect(lifecycle).toHaveText('The app is finalized.');
    await navigate(app, 'Log');
    await expect(app.getByRole('list', { name: 'Startup log' }).getByRole('listitem')).toHaveCount(
      2,
    );
  });
});
