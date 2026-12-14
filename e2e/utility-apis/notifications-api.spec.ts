import { expect, test, type Locator, type Page } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'notifications-api';

async function filter(page: Page, app: Locator, name: string) {
  await app.getByRole('button', { name: /Filter/ }).click();
  await page.getByRole('option', { name, exact: true }).click();
}

test.describe('NotificationsApi', () => {
  testPost(POST, { ref: 'notificationsApiRef', id: 'plugin.notifications.service' });

  test('reads, filters and updates the notifications, also for the page of the plugin', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Notifications API app');
    const status = app.getByRole('status');
    const items = app.getByRole('list', { name: 'Notifications' }).getByRole('listitem');

    // The notifications from before, with their fixed times.
    await expect(status).toHaveText(
      '3 unread and 1 read notifications. The filter matches 4, the list has 4.',
    );
    await expect(items).toContainText([
      'The pipeline of shop-api failed',
      'Shop API has new documentation',
      'The certificate of shop-api expires in 3 days',
      'Welcome to the portal',
    ]);
    await expect(items.first()).toContainText(
      'high · pipelines · plugin:pipelines · 2026-12-01 09:45 · unread',
    );
    await expect(items.nth(2)).toContainText('2026-11-30 16:20 · unread · saved');

    await filter(page, app, 'High severity');
    await expect(items).toHaveCount(2);
    await filter(page, app, 'The oldest two');
    await expect(status).toContainText('The filter matches 4, the list has 2.');
    await expect(items.first()).toContainText('Welcome to the portal');

    await filter(page, app, 'Unread');
    await app.getByRole('button', { name: 'Mark as read: Shop API has new documentation' }).click();
    await expect(status).toHaveText(
      '2 unread and 2 read notifications. The filter matches 2, the list has 2.',
    );

    // The page of the notifications plugin reads the same API.
    await navigate(app, 'Notifications');
    await expect(app.getByRole('heading', { name: 'Unread notifications (2)' })).toBeVisible();
    await expect(app.getByText('The pipeline of shop-api failed')).toBeVisible();
    await expect(app.getByText('Shop API has new documentation')).toBeHidden();

    await navigate(app, 'Inbox');
    await filter(page, app, 'Unread');
    await app.getByRole('button', { name: 'Mark these as read' }).click();
    await expect(status).toHaveText(
      '0 unread and 4 read notifications. The filter matches 0, the list has 0.',
    );
    await filter(page, app, 'Saved');
    await app
      .getByRole('button', {
        name: 'Remove from saved: The certificate of shop-api expires in 3 days',
      })
      .click();
    await expect(items).toHaveCount(0);
  });
});
