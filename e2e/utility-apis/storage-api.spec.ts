import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'storage-api';

test.describe('StorageApi', () => {
  testPost(POST, { ref: 'coreApis.storage', id: 'core.storage' });

  test('writes, observes and removes values, in memory only', async ({ page }) => {
    const app = await openApp(page, POST, 'Storage API app');
    const greeting = app.getByRole('status', { name: 'Greeting' });
    const presence = app.getByRole('status', { name: 'Presence' });
    const stored = page.getByRole('list', { name: /The storage of the app/ });
    const values = stored.getByRole('listitem');

    await expect(greeting).toHaveText('Hello, stranger. The text is medium.');
    await expect(presence).toHaveText('name is absent, textSize is absent, saved 0 times.');
    await expect(page.getByText('The storage of the app: 0 values')).toBeVisible();

    await app.getByRole('textbox', { name: 'Name' }).fill('Ada');
    await app.getByRole('button', { name: 'Save' }).click();
    await expect(greeting).toHaveText('Hello, Ada. The text is medium.');
    await expect(values).toHaveText(['reader/name = "Ada"', 'reader/stats/saves = 1']);

    await app.getByRole('button', { name: /Text size/ }).click();
    await page.getByRole('option', { name: 'large' }).click();
    await expect(greeting).toHaveText('Hello, Ada. The text is large.');
    await expect(presence).toHaveText('name is present, textSize is present, saved 1 times.');
    await expect(values).toHaveCount(3);

    await app.getByRole('button', { name: 'Forget the name' }).click();
    await expect(greeting).toHaveText('Hello, stranger. The text is large.');
    await expect(values).toHaveText(['reader/stats/saves = 1', 'reader/textSize = "large"']);

    // The panel is outside of the app. The page observes the keys and follows.
    await page.getByRole('button', { name: 'Empty the storage' }).click();
    await expect(presence).toHaveText('name is absent, textSize is absent, saved 0 times.');
    await expect(greeting).toHaveText('Hello, stranger. The text is medium.');

    // The embedded app leaves the storage of the browser alone.
    const keys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(keys.filter((key) => key.includes('reader'))).toEqual([]);
  });
});
