import { expect, test } from '@playwright/test';
import { backstageAppsLoaded, pages } from './helpers';

// A page that is wider than the screen makes a phone zoom out, until all of it fits and the
// text is tiny. A single long word is enough for that, like `SearchFilterResultTypeBlueprint`
// in a heading. The layout breaks such words, see `src/layouts/Layout.astro`.

test.use({ viewport: { width: 320, height: 640 } });

for (const { name, path } of pages) {
  test(`${name} is not wider than a small phone`, async ({ page }) => {
    await page.goto(path);
    await backstageAppsLoaded(page);

    const { scrollWidth, clientWidth } = await page.evaluate(() => {
      const { scrollWidth, clientWidth } = document.documentElement;
      return { scrollWidth, clientWidth };
    });
    expect(scrollWidth).toBe(clientWidth);
  });
}
