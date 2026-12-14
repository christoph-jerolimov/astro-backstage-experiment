import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'app-theme-api';

test.describe('AppThemeApi', () => {
  testPost(POST, { ref: 'coreApis.appTheme', id: 'core.apptheme' });

  test('selects a theme, keeps the selection, and clears it', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    const app = await openApp(page, POST, 'App theme API app');
    const html = page.locator('html');
    const selection = app.getByRole('status', { name: 'Selection' });
    const themes = app.getByRole('list', { name: 'Installed themes' }).getByRole('listitem');
    const inUse = themes.filter({ hasText: 'in use' });
    const select = (name: string) =>
      app.getByRole('radiogroup', { name: 'Theme' }).getByRole('radio', { name }).click();

    // Without a selection the app uses the theme for the color scheme of the system.
    await expect(selection).toHaveText('getActiveThemeId(): undefined');
    await expect(themes).toHaveText([
      'Dark Theme: id dark, variant dark',
      'Light Theme: id light, variant light, in use',
    ]);
    await expect(app.getByRole('img', { name: '#0369a1' })).toBeVisible();

    await select('Dark Theme');
    await expect(selection).toHaveText('getActiveThemeId(): "dark"');
    await expect(inUse).toHaveText(/^Dark Theme/);
    await expect(app.getByRole('img', { name: '#7dd3fc' })).toBeVisible();
    // The blog follows the app.
    await expect(html).toContainClass('dark');

    // The selection is in the storage of the browser.
    await page.reload();
    await expect(selection).toHaveText('getActiveThemeId(): "dark"');
    await expect(html).toContainClass('dark');

    await select('No selection');
    await expect(selection).toHaveText('getActiveThemeId(): undefined');
    await expect(inUse).toHaveText(/^Light Theme/);
    await expect(html).not.toContainClass('dark');

    // Without a selection the system decides.
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(inUse).toHaveText(/^Dark Theme/);
    await expect(html).toContainClass('dark');
  });
});
