import { expect, test, type Locator, type Page } from '@playwright/test';
import { backstageAppsLoaded } from '../helpers';

// The posts about the utility APIs. Every post embeds a Backstage app (some two), the tests
// use the apps the way the posts ask their readers to. Every post has a file of its own.

export const OVERVIEW = 'utility-apis';

/** Opens a post and waits for the first page of one of its apps. */
export async function openApp(page: Page, post: string, title: string): Promise<Locator> {
  await page.goto(`/blog/${post}/`);
  const app = page.locator(`[data-backstage-app="${title}"]`);
  // Apps with the plugins of the catalog or the scaffolder take a while on a busy machine.
  await expect(app.locator('h1, article').first()).toBeVisible({ timeout: 15_000 });
  return app;
}

export function nav(app: Locator): Locator {
  return app.getByRole('navigation', { name: 'App navigation' });
}

export async function navigate(app: Locator, name: string) {
  await nav(app).getByRole('link', { name }).click();
  await expect(nav(app).getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
}

/**
 * The test that every post about a utility API has: the post loads without errors, shows the
 * facts about its API and code, and links back to the overview.
 */
export function testPost(post: string, facts: { ref: string; id: string }) {
  test(`${post} loads without errors and links back to the overview`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => {
      // The blog has no favicon, the browser logs the failed request as an error.
      const isFavicon = message.location().url.endsWith('/favicon.ico');
      if (message.type() === 'error' && !isFavicon) errors.push(message.text());
    });

    await page.goto(`/blog/${post}/`);
    await backstageAppsLoaded(page);
    await expect(page.locator('pre.astro-code').first()).toBeVisible();
    expect(errors).toEqual([]);

    const table = page.getByRole('table', { name: 'Facts about the API' });
    await expect(table).toContainText(facts.ref);
    await expect(table).toContainText(facts.id);
    // The first link of the facts leads to the API docs. An alpha API has no page there, the
    // first link of its facts is the source.
    await expect(table.getByRole('link').first()).toHaveAttribute(
      'href',
      /^https:\/\/(backstage\.io\/api\/stable|github\.com\/backstage\/backstage\/blob\/master)\//,
    );

    await page
      .getByRole('article')
      .getByRole('link', { name: 'the utility APIs of Backstage' })
      .click();
    await expect(page).toHaveURL(new RegExp(`/blog/${OVERVIEW}/$`));
  });
}
