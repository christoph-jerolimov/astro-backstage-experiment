import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { backstageAppsLoaded, pages, watchRequests } from './helpers';

// Compares every page in both themes with the screenshots in `e2e/screenshots`, so that
// unintended layout changes fail the tests. After an intended change, update the
// screenshots with `npm run test:e2e:update` and commit them (see README.md). New posts are
// picked up automatically and fail until their screenshots are committed.

const screenshotStyles = readFileSync('e2e/screenshots.css', 'utf8');

for (const colorScheme of ['light', 'dark'] as const) {
  // The tag is for the CI workflow: these tests are the slowest, and run in jobs of their own.
  test.describe(`${colorScheme} theme`, { tag: '@screenshot' }, () => {
    test.use({ colorScheme });

    for (const { name, path } of pages) {
      test(`${name} matches the screenshot`, async ({ page }) => {
        // The fonts of the screenshots are there before the apps render. The picture of the
        // catalog graph plugin measures the names of its entities once, and never again.
        await page.addInitScript((css) => {
          const add = () => {
            const style = document.createElement('style');
            style.textContent = css;
            document.head.append(style);
          };
          if (document.head) add();
          else document.addEventListener('DOMContentLoaded', add);
        }, screenshotStyles);
        // The apps count as loaded when no request for their code is on its way.
        watchRequests(page);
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
