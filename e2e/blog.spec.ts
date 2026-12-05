import { expect, test } from '@playwright/test';
import { backstageAppsLoaded, hydrated } from './helpers';

test.describe('home page', () => {
  test('lists all posts, newest first', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText([
      'Routes between plugins: external routes and their bindings',
      'Conditional extensions: if, and feature flags',
      'Permissions: parts of a plugin for some viewers',
      'The app visualizer: every extension of a running app',
      'app.extensions: the config of the extensions, in depth',
      'page:catalog: the list of the catalog, in pages or replaced',
      'page:catalog/entity: groups for the tabs of an entity',
      'sub-page:scaffolder/templates: groups of templates',
      'page:techdocs/reader: the reader without its header',
      'app: the extension around everything',
      'app/root: the router, the sign-in page and what is around the layout',
      'app/layout: where the navigation and the content go',
      'app/nav: from the pages of the app to a navigation',
      'app/routes: the page for the current location',
      'EntityHeaderBlueprint (deprecated): the older way to replace a header',
      'The app skeleton: five extensions that every app has',
      'AddonBlueprint: addons for the documentation',
      'The TechDocs empty state: replacing an extension without a blueprint',
      'FormFieldBlueprint: fields for the forms of templates',
      'FormDecoratorBlueprint: add values and secrets to a template',
      'ScaffolderTemplateFilterBlueprint: which templates a viewer sees',
      'scaffolderTemplateOutputsBlueprint: what a finished task shows',
      'HomePageWidgetBlueprint: widgets for the home page',
      'HomePageLayoutBlueprint: another layout for the home page',
      'EntityCardBlueprint: cards on the pages of the catalog',
      'EntityContentBlueprint: tabs on the pages of the catalog',
      'EntityContentLayoutBlueprint: where the cards of an entity go',
      'EntityHeaderLayoutBlueprint: your own header for entities',
      'EntityContextMenuItemBlueprint: items in the menu of an entity',
      'EntityIconLinkBlueprint: links in the about card',
      'CatalogFilterBlueprint: filters for the list of the catalog',
      'CatalogExportConfigBlueprint: formats and columns for the export',
      'SearchResultListItemBlueprint: how a search result looks',
      'SearchFilterResultTypeBlueprint: types of search results',
      'SearchFilterBlueprint: filters for the search',
      'The extension blueprints of the new frontend system',
      'Your own extension blueprint',
      'PageBlueprint: pages and their routes',
      'SubPageBlueprint: tabs in the header of a page',
      'PluginHeaderActionBlueprint: actions in the header of a plugin',
      'PluginWrapperBlueprint: a provider around a plugin',
      'ApiBlueprint: utility APIs and how to replace them',
      'AppRootElementBlueprint: elements outside of the layout',
      'NavContentBlueprint: your own navigation',
      'AppRootWrapperBlueprint: a provider around the app',
      'SwappableComponentBlueprint: replace components of the app',
      'ThemeBlueprint: themes for the app',
      'IconBundleBlueprint: icons by key',
      'TranslationBlueprint: languages and other words',
      'SignInPageBlueprint: your own sign-in page',
      'AnalyticsImplementationBlueprint: where the events go',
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

    await page.getByRole('link', { name: 'Astro Backstage Blog' }).click();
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
