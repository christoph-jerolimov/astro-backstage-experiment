import { expect, test, type Page } from '@playwright/test';
import { sections } from '../src/series';
import { backstageAppsLoaded, hydrated } from './helpers';

test.describe('home page', () => {
  test('lists all posts, newest first', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
    const titles = page.getByRole('heading', { level: 2 });
    await expect(titles).toHaveCount(sections.flatMap((section) => section.posts).length);
    await expect(titles.first()).toHaveText(
      'Routes between plugins: external routes and their bindings',
    );
    await expect(titles.last()).toHaveText('Hello, world!');

    const dates = await page
      .locator('main time')
      .evaluateAll((times) => times.map((time) => time.getAttribute('datetime') ?? ''));
    expect(dates).toHaveLength(await titles.count());
    expect(dates).toEqual([...dates].sort().reverse());
  });

  test('navigates to a post and back', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('link', { name: /Hello, world!/ }).click();
    await expect(page).toHaveURL(/\/blog\/hello-world\/$/);
    await expect(page).toHaveTitle('Hello, world!');
    await expect(page.getByRole('heading', { level: 1, name: 'Hello, world!' })).toBeVisible();

    await page.getByRole('link', { name: 'Astro Backstage Blog' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
  });
});

test.describe('tutorials page', () => {
  test('lists the posts in sections, in the order to read them', async ({ page }) => {
    await page.goto('/tutorials/');

    await expect(page).toHaveTitle('Tutorials');
    await expect(page.getByRole('heading', { level: 1, name: 'Tutorials' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(
      sections.map((section) => section.title),
    );
    for (const section of [sections[0], sections.at(-1)!]) {
      const links = page.getByRole('region', { name: section.title }).getByRole('link');
      await expect(links).toHaveCount(section.posts.length);
      for (const [index, id] of section.posts.entries()) {
        await expect(links.nth(index)).toHaveAttribute('href', new RegExp(`/blog/${id}/$`));
      }
    }
    await expect(page.getByRole('heading', { level: 3 })).toHaveCount(
      sections.flatMap((section) => section.posts).length,
    );
    await expect(
      page
        .getByRole('region', { name: 'Routes and conditions' })
        .getByRole('heading', { level: 3 }),
    ).toHaveText([
      'Routes between plugins: external routes and their bindings',
      'Conditional extensions: if, and feature flags',
      'Permissions: parts of a plugin for some viewers',
    ]);
  });

  test('jumps to a section from the list of sections', async ({ page }) => {
    await page.goto('/tutorials/');

    const heading = page.getByRole('heading', { level: 2, name: 'Blueprints of the catalog' });
    await expect(heading).not.toBeInViewport();
    await page
      .getByRole('navigation', { name: 'Sections' })
      .getByRole('link', { name: 'Blueprints of the catalog 9' })
      .click();
    await expect(page).toHaveURL(/\/tutorials\/#blueprints-of-the-catalog$/);
    await expect(heading).toBeInViewport();
  });

  test('links to the overview of the series and to a post', async ({ page }) => {
    await page.goto('/tutorials/');

    await page.getByRole('link', { name: 'the overview of the series' }).click();
    await expect(page).toHaveURL(/\/blog\/extension-blueprints\/$/);

    await page.goto('/tutorials/');
    await page.getByRole('link', { name: /^ThemeBlueprint/ }).click();
    await expect(page).toHaveURL(/\/blog\/theme-blueprint\/$/);
  });
});

test.describe('header', () => {
  const pages = (page: Page) => page.getByRole('navigation', { name: 'Pages' });

  test('goes from the blog to the tutorials and back', async ({ page }) => {
    await page.goto('/');
    await expect(pages(page).getByRole('link')).toHaveText(['Blog', 'Tutorials']);
    await expect(pages(page).getByRole('link', { name: 'Blog' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await pages(page).getByRole('link', { name: 'Tutorials' }).click();
    await expect(page).toHaveURL(/\/tutorials\/$/);
    await expect(pages(page).getByRole('link', { name: 'Tutorials' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(pages(page).getByRole('link', { name: 'Blog' })).not.toHaveAttribute(
      'aria-current',
    );

    await pages(page).getByRole('link', { name: 'Blog' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
  });

  test('marks no page on a post', async ({ page }) => {
    await page.goto('/blog/hello-world/');

    await expect(pages(page).getByRole('link')).toHaveCount(2);
    await expect(pages(page).locator('[aria-current]')).toHaveCount(0);
  });
});

test.describe('post', () => {
  const around = (page: Page) => page.getByRole('navigation', { name: 'Posts before and after' });

  test('links to the posts before and after it', async ({ page }) => {
    await page.goto('/blog/hello-world/');

    // The first post has no post before it.
    await expect(around(page).getByRole('link')).toHaveText([/^Next\s*Formatted source code$/]);
    await around(page).getByRole('link', { name: /Next/ }).click();
    await expect(page).toHaveURL(/\/blog\/formatted-source-code\/$/);

    await expect(around(page).getByRole('link')).toHaveText([
      /^Previous\s*Hello, world!$/,
      /^Next\s*An interactive counter$/,
    ]);
    await around(page)
      .getByRole('link', { name: /Previous/ })
      .click();
    await expect(page).toHaveURL(/\/blog\/hello-world\/$/);
  });

  test('goes on with the first post of the next section', async ({ page }) => {
    await page.goto('/blog/backstage-apps/');

    await expect(around(page).getByRole('link', { name: /Next/ })).toHaveAttribute(
      'href',
      /\/blog\/extension-blueprints\/$/,
    );

    // The last post has no post after it.
    const last = sections.at(-1)!.posts.at(-1)!;
    await page.goto(`/blog/${last}/`);
    await expect(around(page).getByRole('link')).toHaveCount(1);
    await expect(around(page).getByRole('link', { name: /Previous/ })).toBeVisible();
  });

  test('links to its section on the tutorials page', async ({ page }) => {
    await page.goto('/blog/theme-blueprint/');

    await page.getByRole('link', { name: 'Blueprints for the app', exact: true }).click();
    await expect(page).toHaveURL(/\/tutorials\/#blueprints-for-the-app$/);
    await expect(
      page.getByRole('heading', { level: 2, name: 'Blueprints for the app' }),
    ).toBeInViewport();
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

test.describe('fonts', () => {
  // The stylesheet of Backstage UI styles the whole page, the posts with embedded Backstage
  // apps must look like the other posts.
  const posts = [
    'interactive-counter',
    'inline-backstage-apps',
    'backstage-apps',
    'custom-extension-blueprint',
    'theme-blueprint',
  ];

  for (const post of posts) {
    test(`${post} uses the fonts of the blog`, async ({ page }) => {
      await page.goto(`/blog/${post}/`);
      await backstageAppsLoaded(page);

      await expect(page.locator('article > p').first()).toHaveCSS(
        'font-family',
        /^"Inter Variable"/,
      );
      for (const code of [page.locator('article > p code'), page.locator('pre.astro-code')]) {
        await expect(code.first()).toHaveCSS('font-family', /^"JetBrains Mono Variable"/);
      }
    });
  }
});
