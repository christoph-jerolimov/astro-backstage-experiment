import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { backstageAppsLoaded } from './helpers';

// Compares every page in both themes with the screenshots in `e2e/screenshots`, so that
// unintended layout changes fail the tests. After an intended change, update the
// screenshots with `npm run test:e2e:update` and commit them (see README.md).

// New posts are picked up automatically and fail until their screenshots are committed.
const posts = readdirSync(new URL('../src/content/blog', import.meta.url))
  .filter((file) => /\.mdx?$/.test(file))
  .map((file) => file.replace(/\.mdx?$/, ''))
  .sort();

const pages = [
  { name: 'home', path: '/' },
  ...posts.map((id) => ({ name: `blog-${id}`, path: `/blog/${id}/` })),
];

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    for (const { name, path } of pages) {
      test(`${name} matches the screenshot`, async ({ page }) => {
        await page.goto(path);
        await backstageAppsLoaded(page);

        await expect(page).toHaveScreenshot(`${name}-${colorScheme}.png`, { fullPage: true });
      });
    }
  });
}
