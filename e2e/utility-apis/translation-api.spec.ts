import { expect, test } from '@playwright/test';
import { nav, openApp, testPost } from './helpers';

const POST = 'translation-api';

test.describe('TranslationApi', () => {
  testPost(POST, { ref: 'coreApis.translation', id: 'core.translation' });

  test('translates messages with values, plurals, formats and elements', async ({ page }) => {
    const app = await openApp(page, POST, 'Translation API app');
    const basket = app.getByRole('status', { name: 'Basket' });

    await expect(app.getByText('Good morning, Ada!')).toBeVisible();
    await expect(basket).toHaveText('Nothing yet. Press the plus.');
    await app.getByRole('button', { name: 'One more' }).click();
    await expect(basket).toHaveText('1 roll in the basket That is €0.80.');
    await app.getByRole('button', { name: 'One more' }).click();
    await expect(basket).toHaveText('2 rolls in the basket That is €1.60.');
    await expect(app.getByRole('link', { name: 'our promise' })).toBeVisible();

    await app.getByRole('radio', { name: 'Deutsch' }).click();
    await expect(app.getByText('Guten Morgen, Ada!')).toBeVisible();
    // The German format has a space that does not break before the sign of the currency.
    await expect(basket).toHaveText(/^2 Brötchen im Korb Das macht 1,60\s€\.$/);
    await expect(app.getByRole('link', { name: 'unser Versprechen' })).toBeVisible();
    await expect(nav(app).getByRole('link', { name: 'Bäckerei' })).toBeVisible();
    await expect(app.getByRole('radiogroup', { name: 'Sprache' })).toBeVisible();

    await app.getByRole('button', { name: 'Eins weniger' }).click();
    await expect(basket).toHaveText(/^1 Brötchen im Korb Das macht 0,80\s€\.$/);
  });

  test('the API has the default messages until the ones of the language are loaded', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Translation API app');
    const receipt = app.getByRole('status', { name: 'Receipt' });

    await app.getByRole('button', { name: 'One more' }).click();
    await app.getByRole('button', { name: 'Receipt now' }).click();
    await expect(receipt).toHaveText('Receipt: 1 roll, paid. (ready: true)');

    await app.getByRole('radio', { name: 'Deutsch' }).click();
    await expect(app.getByText('Guten Morgen, Ada!')).toBeVisible();
    await app.getByRole('button', { name: 'Receipt now' }).click();
    await expect(receipt).toHaveText('Receipt: 1 roll, paid. (ready: false)');

    await app.getByRole('button', { name: 'Receipt when ready' }).click();
    await expect(receipt).toHaveText('Quittung: 1 Brötchen, bezahlt. (ready: true)');
    await app.getByRole('button', { name: 'Eins mehr' }).click();
    await app.getByRole('button', { name: 'Receipt now' }).click();
    await expect(receipt).toHaveText('Quittung: 2 Brötchen, bezahlt. (ready: true)');

    // The language is in memory, the storage of the browser has no language.
    expect(await page.evaluate(() => window.localStorage.getItem('language'))).toBeNull();
  });
});
