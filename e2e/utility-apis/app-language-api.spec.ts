import { expect, test } from '@playwright/test';
import { nav, openApp, testPost } from './helpers';

const POST = 'app-language-api';

test.describe('AppLanguageApi', () => {
  testPost(POST, { ref: 'coreApis.appLanguage', id: 'core.applanguage' });

  test('selects a language for the messages and the formats, and rejects an unknown one', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'App language API app');
    const lunch = app.getByRole('status', { name: 'Lunch' });
    const language = app.getByRole('status', { name: 'Language' });
    const languages = app.getByRole('radiogroup', { name: 'Language' }).getByRole('radio');

    await expect(lunch).toHaveText(
      'Soup of the dayPrice: €4.50Served on: Friday, December 18, 2026',
    );
    await expect(language).toHaveText('getLanguage(): en, getAvailableLanguages(): en, de, fr');
    await expect(languages).toHaveText(['English', 'German', 'French']);

    await languages.filter({ hasText: 'German' }).click();
    await expect(lunch).toHaveText(
      /^TagessuppePreis: 4,50\s€Serviert am: Freitag, 18\. Dezember 2026$/,
    );
    await expect(language).toContainText('getLanguage(): de');
    await expect(languages).toHaveText(['Englisch', 'Deutsch', 'Französisch']);
    // The title of the page is a message too.
    await expect(nav(app).getByRole('link', { name: 'Mittagessen' })).toBeVisible();

    await languages.filter({ hasText: 'Französisch' }).click();
    await expect(lunch).toContainText('Soupe du jour');
    await expect(lunch).toContainText('vendredi 18 décembre 2026');

    await app.getByRole('button', { name: 'italien' }).click();
    await expect(app.getByRole('alert')).toContainText(
      "Failed to change language to 'it', available languages are 'en', 'de', 'fr'",
    );
    await expect(language).toContainText('getLanguage(): fr');

    await app.getByRole('button', { name: 'setLanguage()' }).click();
    await expect(lunch).toContainText('Soup of the day');
    await expect(language).toContainText('getLanguage(): en');
    await expect(app.getByRole('alert')).toHaveCount(0);
  });
});
