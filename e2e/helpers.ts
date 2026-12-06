import { readdirSync } from 'node:fs';
import { expect, type Locator, type Page } from '@playwright/test';

const posts = readdirSync(new URL('../src/content/blog', import.meta.url))
  .filter((file) => /\.mdx?$/.test(file))
  .map((file) => file.replace(/\.mdx?$/, ''))
  .sort();

/**
 * The home page, the list of all posts, the tutorials page, pages of tags and every post.
 * New posts are picked up automatically.
 */
export const pages = [
  { name: 'home', path: '/' },
  { name: 'blog', path: '/blog/' },
  { name: 'tutorials', path: '/tutorials/' },
  // Two of the pages of tags: one of a plugin, and one of an audience.
  { name: 'tag-catalog', path: '/tags/catalog/' },
  { name: 'tag-users', path: '/tags/users/' },
  ...posts.map((id) => ({ name: `blog-${id}`, path: `/blog/${id}/` })),
];

/** Waits until all React components on the page are interactive. */
export async function hydrated(page: Page) {
  // Components with `client:visible` are only hydrated once they are scrolled into view.
  for (const island of await page.locator('astro-island').all()) {
    await island.scrollIntoViewIfNeeded();
  }
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}

/**
 * Waits until the content of an element has not changed for half a second. Pages of the
 * catalog load in steps: the entity, then the content of the page, then every card.
 */
async function settled(element: Locator) {
  let last = '';
  let since = Date.now();
  await expect(async () => {
    const current = await element.evaluate((node) => {
      const { width, height } = node.getBoundingClientRect();
      return `${width}x${height}:${node.textContent?.length}`;
    });
    if (current !== last) {
      last = current;
      since = Date.now();
    }
    expect(Date.now() - since).toBeGreaterThanOrEqual(500);
  }).toPass({ intervals: [100] });
}

/** Waits until all embedded Backstage apps on the page show the page they start with. */
export async function backstageAppsLoaded(page: Page) {
  await hydrated(page);
  const apps = page.locator('[data-backstage-app]');
  for (const app of await apps.all()) {
    await app.scrollIntoViewIfNeeded();
    // Every page of an app has a title, and the app shows a progress bar while it loads. The
    // page of the home plugin has no header, its content is an article.
    await expect(app.locator('h1, article').first()).toBeVisible();
    await settled(app);
    await expect(app.getByRole('progressbar')).toHaveCount(0);
  }
}
