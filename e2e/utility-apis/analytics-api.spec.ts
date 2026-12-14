import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'analytics-api';

test.describe('AnalyticsApi', () => {
  testPost(POST, { ref: 'coreApis.analytics', id: 'core.analytics' });

  test('captures the events of the plugin, of a link and of the navigation', async ({ page }) => {
    const app = await openApp(page, POST, 'Analytics API app');
    const events = app.getByRole('list', { name: 'Captured events' }).getByRole('listitem');

    // The app captures the first location before the reader does anything: once with its own
    // context, and once with the context of the page.
    await expect(events).toHaveText([
      'navigate /context: pluginId=app extensionId=app/root',
      'navigate /context: pluginId=help extensionId=page:help',
    ]);

    const article = app.getByRole('group', { name: 'Install the app' });
    await article.getByRole('button', { name: 'Not helpful' }).click();
    await expect(events.last()).toHaveText(
      'rate Install the app (0)' +
        'attributes: helpful=false, ' +
        'context: pluginId=help extensionId=page:help section=guides article=install',
    );

    await app.getByRole('button', { name: 'Capture a raw event' }).click();
    await expect(events.last()).toHaveText(
      'ping raw eventcontext: pluginId=help extensionId=page:help',
    );

    await navigate(app, 'About');
    await expect(events).toHaveCount(6);
    await expect(events.nth(4)).toContainText('click About');
    await expect(events.nth(4)).toContainText('attributes: to=/about');
    await expect(events.nth(5)).toContainText('navigate /about');
    await expect(events.nth(5)).toContainText('extensionId=page:help/about');
  });
});
