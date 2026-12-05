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

        // The screenshots have their own fonts, see `screenshots.css`. Some components measure
        // their text when they render, like the line below the tabs of the older pages of
        // Backstage. They measure again when the window changes its size, which takes them
        // a moment. Without this, such a line has the width of the font of the machine or of
        // the font of the screenshot, depending on when the component rendered last.
        await page.addStyleTag({ path: 'e2e/screenshots.css' });
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await page.evaluate(() => window.dispatchEvent(new Event('resize')));
        await page.waitForTimeout(300);

        // Playwright takes screenshots until two in a row are the same. A screenshot of a
        // long post takes more than a second in CI, the default of 5 seconds is enough for
        // three of them, and too short when the first one is taken a moment too early.
        await expect(page).toHaveScreenshot(`${name}-${colorScheme}.png`, {
          fullPage: true,
          timeout: 15_000,
        });
      });
    }
  });
}
