import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'signal-api';

test.describe('SignalApi', () => {
  testPost(POST, { ref: 'signalApiRef', id: 'plugin.signal.service' });

  test('gives a message to the subscribers of its channel, the hook has the last one', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Signal API app');
    const last = app.getByRole('status', { name: 'Last signal' });
    const all = app.getByRole('list', { name: 'All signals' }).getByRole('listitem');
    const published = app.getByRole('status', { name: 'Published' });
    const choose = async (label: RegExp, channel: string) => {
      await app.getByRole('button', { name: label }).click();
      await page.getByRole('option', { name: channel, exact: true }).click();
    };

    await expect(last).toHaveText('No signal yet.');
    await expect(all).toHaveCount(0);

    await app.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(published).toHaveText('Subscribers on builds that got the message: 2.');
    await expect(last).toHaveText('{"component":"shop-api","status":"passed"}');
    await expect(all).toHaveText(['builds: {"component":"shop-api","status":"passed"}']);

    // Three messages in a row: a call for each, and one render with the last one.
    await app.getByRole('button', { name: 'Publish three' }).click();
    await expect(last).toHaveText('{"component":"shop-api","status":"passed","number":3}');
    await expect(all).toHaveCount(4);
    await expect(all.nth(1)).toContainText('"number":1');
    await expect(all.nth(3)).toContainText('"number":3');

    await choose(/Channel/, 'deploys');
    await app.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(published).toHaveText('Nobody listens on deploys. The message is gone.');
    await expect(all).toHaveCount(4);

    await choose(/Listen on/, 'deploys');
    await app.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(published).toHaveText('Subscribers on deploys that got the message: 1.');
    await expect(all).toHaveCount(5);
    await expect(all.nth(4)).toContainText('deploys: ');

    await app.getByRole('button', { name: 'Unsubscribe' }).click();
    await app.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(published).toHaveText('Nobody listens on deploys. The message is gone.');
    await app.getByRole('button', { name: 'Subscribe', exact: true }).click();

    await app.getByRole('textbox', { name: 'Message' }).fill('"passed"');
    await app.getByRole('button', { name: 'Publish', exact: true }).click();
    await expect(app.getByRole('alert')).toHaveText(
      'The message must be a JSON object, like {"status":"passed"}.',
    );
    await expect(all).toHaveCount(5);
  });
});
