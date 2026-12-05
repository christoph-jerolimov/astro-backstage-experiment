import { expect, type Page } from '@playwright/test';

/** Waits until all React components on the page are interactive. */
export async function hydrated(page: Page) {
  // Components with `client:visible` are only hydrated once they are scrolled into view.
  for (const island of await page.locator('astro-island').all()) {
    await island.scrollIntoViewIfNeeded();
  }
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}

/** Waits until all embedded Backstage apps on the page show the page they start with. */
export async function backstageAppsLoaded(page: Page) {
  await hydrated(page);
  const apps = page.locator('[data-backstage-app]');
  for (const app of await apps.all()) {
    await app.scrollIntoViewIfNeeded();
    // Every page of an app has a title, and the app shows a progress bar while it loads.
    await expect(app.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(app.getByRole('progressbar')).toHaveCount(0);
  }
}
