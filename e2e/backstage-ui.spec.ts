import { expect, test, type Page } from '@playwright/test';
import { hydrated } from './helpers';

// The posts about Backstage UI render components without a Backstage app around them, see
// `src/backstage/ui/UiExample.astro`. Every example is a file in `src/backstage/ui/examples`.

const example = (page: Page, name: string) => page.locator(`[data-backstage-ui="${name}"]`);

async function openPost(page: Page, post: string) {
  await page.goto(`/blog/${post}/`);
  await hydrated(page);
}

test.describe('examples of Backstage UI', () => {
  test('follow the theme of the blog', async ({ page }) => {
    await openPost(page, 'backstage-ui-layout');
    const text = example(page, 'Text');

    await expect(text).toHaveAttribute('data-theme-mode', 'light');
    await expect(text).toHaveCSS('background-color', 'rgb(245, 245, 245)');

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(text).toHaveAttribute('data-theme-mode', 'dark');
    await expect(text).toHaveCSS('background-color', 'rgb(51, 51, 51)');
    // Menus and dialogs are rendered in the body, it has the theme too.
    await expect(page.locator('body')).toHaveAttribute('data-theme-mode', 'dark');
  });

  test('do not change the page around them', async ({ page }) => {
    await openPost(page, 'backstage-ui-layout');

    await expect(page.locator('article > p').nth(1)).toHaveCSS('font-family', /^"Inter Variable"/);
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    // An example has the fonts of Backstage UI.
    await expect(example(page, 'Text')).not.toHaveCSS('font-family', /^"Inter Variable"/);
  });

  test('show the source of every example', async ({ page }) => {
    await openPost(page, 'backstage-ui-layout');

    await expect(page.locator('[data-backstage-ui]')).toHaveCount(8);
    await expect(page.locator('pre.astro-code')).toHaveCount(8);
    await expect(page.locator('pre.astro-code').first()).toContainText(
      "import { Flex, Text } from '@backstage/ui';",
    );
  });
});

test.describe('layout, text and cards', () => {
  test.beforeEach(async ({ page }) => {
    await openPost(page, 'backstage-ui-layout');
  });

  test('Text renders the element of `as`', async ({ page }) => {
    const text = example(page, 'Text');
    await expect(text.getByRole('heading', { level: 3 })).toHaveText('A title');
    await expect(text.getByText('A text that is too long')).toHaveCSS('text-overflow', 'ellipsis');
  });

  test('Flex has a row for the desktop and a column for a phone', async ({ page }) => {
    const row = example(page, 'Flex').getByText('A column on a phone').locator('../..');
    await expect(row).toHaveCSS('flex-direction', 'row');

    await page.setViewportSize({ width: 400, height: 800 });
    await expect(row).toHaveCSS('flex-direction', 'column');
  });

  test('Card counts the presses', async ({ page }) => {
    const card = example(page, 'Card');
    await expect(card.getByRole('button', { name: 'Count a press' })).toBeAttached();
    // The button is behind the content of the card. A reader clicks the card.
    await card.getByText('A card to press').click();
    await card.getByText('A card to press').click();
    await expect(card.getByText('Pressed 2 times.')).toBeVisible();
  });

  test('Link opens another site in a new tab', async ({ page }) => {
    const link = example(page, 'Link').getByRole('link', { name: /in a new tab/ });
    await expect(link).toHaveAttribute('href', 'https://backstage.io/docs');
    await expect(link).toHaveAttribute('target', '_blank');
  });

  test('Avatar shows the initials without a picture', async ({ page }) => {
    await expect(example(page, 'Avatar').getByText('GH')).toBeVisible();
  });

  test('Skeleton gives way to the content', async ({ page }) => {
    const skeleton = example(page, 'Skeleton');
    await expect(skeleton.getByText('Shop frontend')).toHaveCount(0);

    await skeleton.getByRole('button', { name: 'Finish loading' }).click();
    await expect(skeleton.getByText('Shop frontend')).toBeVisible();
    await expect(skeleton.getByRole('button', { name: 'Load again' })).toBeVisible();
  });
});
