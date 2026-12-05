import { expect, test, type Page } from '@playwright/test';

/** Waits until all React components on the page are interactive. */
async function hydrated(page: Page) {
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}

test.describe('home page', () => {
  test('lists all posts, newest first', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'Two tiny Backstage apps',
      'Two Backstage apps in one blog post',
      'A temperature converter',
      'An interactive counter',
      'Formatted source code',
      'Hello, world!',
    ]);
  });

  test('navigates to a post and back', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: /Hello, world!/ }).click();
    await expect(page).toHaveURL(/\/blog\/hello-world\/$/);
    await expect(page).toHaveTitle('Hello, world!');
    await expect(page.getByRole('heading', { level: 1, name: 'Hello, world!' })).toBeVisible();

    await page.getByRole('link', { name: 'Astro Blog' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
  });
});

test.describe('markdown post', () => {
  test('renders highlighted code blocks', async ({ page }) => {
    await page.goto('/blog/formatted-source-code/');

    const codeBlocks = page.locator('pre.astro-code');
    await expect(codeBlocks).toHaveCount(5);
    await expect(codeBlocks.first()).toContainText('interface Post');
    // Shiki wraps every token in a span with an inline color.
    await expect(codeBlocks.first().locator('span[style*="color"]').first()).toBeVisible();
  });
});

test.describe('mdx posts with inline tsx demos', () => {
  test('counter increments, decrements and resets', async ({ page }) => {
    await page.goto('/blog/interactive-counter/');
    await hydrated(page);

    const counter = page.locator('astro-island').first();
    const count = counter.getByRole('status');
    await expect(count).toHaveText('0');

    await counter.getByRole('button', { name: '+' }).click();
    await counter.getByRole('button', { name: '+' }).click();
    await expect(count).toHaveText('2');

    await counter.getByRole('button', { name: '−' }).click();
    await expect(count).toHaveText('1');

    await counter.getByRole('button', { name: 'Reset' }).click();
    await expect(count).toHaveText('0');
  });

  test('counter uses the props passed in the mdx file', async ({ page }) => {
    await page.goto('/blog/interactive-counter/');
    await hydrated(page);

    const counter = page.locator('astro-island').nth(1);
    await expect(counter.getByRole('status')).toHaveText('10');

    await counter.getByRole('button', { name: '+' }).click();
    await expect(counter.getByRole('status')).toHaveText('15');
  });

  test('counter post shows the source code of the component', async ({ page }) => {
    await page.goto('/blog/interactive-counter/');

    await expect(page.locator('pre.astro-code').last()).toContainText(
      'export default function Counter',
    );
  });

  test('temperature converter keeps both inputs in sync', async ({ page }) => {
    await page.goto('/blog/temperature-converter/');
    await hydrated(page);

    const celsius = page.getByLabel('°C');
    const fahrenheit = page.getByLabel('°F');
    await expect(celsius).toHaveValue('20');
    await expect(fahrenheit).toHaveValue('68');

    await celsius.fill('37');
    await expect(fahrenheit).toHaveValue('98.6');

    await fahrenheit.fill('50');
    await expect(celsius).toHaveValue('10');
  });
});
