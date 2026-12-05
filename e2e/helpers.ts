import { expect, type Page } from '@playwright/test';

/** Waits until all React components on the page are interactive. */
export async function hydrated(page: Page) {
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}
