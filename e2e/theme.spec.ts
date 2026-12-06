import { expect, test, type Page } from '@playwright/test';
import { backstageAppsLoaded } from './helpers';

const WHITE = 'rgb(255, 255, 255)';

async function expectTheme(page: Page, theme: 'light' | 'dark') {
  const html = page.locator('html');
  const body = page.locator('body');
  if (theme === 'dark') {
    await expect(html).toContainClass('dark');
    await expect(body).not.toHaveCSS('background-color', WHITE);
  } else {
    await expect(html).not.toContainClass('dark');
    await expect(body).toHaveCSS('background-color', WHITE);
  }
}

test.describe('system preference', () => {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`uses the ${colorScheme} theme when the system prefers it`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto('/');

      await expectTheme(page, colorScheme);
    });
  }

  test('follows a change of the system preference', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expectTheme(page, 'light');

    await page.emulateMedia({ colorScheme: 'dark' });
    await expectTheme(page, 'dark');

    await page.emulateMedia({ colorScheme: 'light' });
    await expectTheme(page, 'light');
  });
});

test.describe('theme toggle', () => {
  test('switches between the light and the dark theme', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expectTheme(page, 'dark');

    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expectTheme(page, 'light');
    await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
  });

  test('keeps the chosen theme on other pages and after a reload', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/blog/');
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();

    await page.getByRole('link', { name: /Hello, world!/ }).click();
    await expect(page).toHaveURL(/\/blog\/hello-world\/$/);
    await expectTheme(page, 'dark');

    await page.reload();
    await expectTheme(page, 'dark');
  });

  test('prefers the chosen theme over the system preference', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expectTheme(page, 'light');

    await page.reload();
    await expectTheme(page, 'light');

    // A change of the system preference no longer affects the page.
    await page.emulateMedia({ colorScheme: 'light' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await expectTheme(page, 'light');
  });
});

test.describe('code blocks', () => {
  const themes = [
    { colorScheme: 'light', background: WHITE, text: 'rgb(36, 41, 46)' },
    { colorScheme: 'dark', background: 'rgb(36, 41, 46)', text: 'rgb(225, 228, 232)' },
  ] as const;

  for (const { colorScheme, background, text } of themes) {
    test(`are highlighted with the ${colorScheme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme });

      // One code block comes from markdown, the other one from the <Code> component.
      for (const path of ['/blog/formatted-source-code/', '/blog/interactive-counter/']) {
        await page.goto(path);
        const codeBlock = page.locator('pre.astro-code').last();
        await expect(codeBlock).toHaveCSS('background-color', background);
        await expect(codeBlock).toHaveCSS('color', text);
      }
    });
  }
});

test.describe('embedded Backstage apps', () => {
  test('follow the theme of the blog', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/blog/backstage-apps/');
    await backstageAppsLoaded(page);

    // Backstage sets its theme as an attribute of the body.
    const body = page.locator('body');
    const app = page.locator('[data-backstage-app]').first();
    await expect(body).toHaveAttribute('data-theme-mode', 'light');
    const lightBackground = await app.evaluate((el) => getComputedStyle(el).backgroundColor);

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(body).toHaveAttribute('data-theme-mode', 'dark');
    await expect(app).not.toHaveCSS('background-color', lightBackground);

    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(body).toHaveAttribute('data-theme-mode', 'light');
    await expect(app).toHaveCSS('background-color', lightBackground);

    // The chosen theme also applies to the apps of other posts, whatever the system prefers.
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/blog/inline-backstage-apps/');
    await backstageAppsLoaded(page);
    await expect(body).toHaveAttribute('data-theme-mode', 'light');
  });

  test('use the dark theme when the system prefers it', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/blog/inline-backstage-apps/');
    await backstageAppsLoaded(page);

    await expect(page.locator('body')).toHaveAttribute('data-theme-mode', 'dark');
  });
});
