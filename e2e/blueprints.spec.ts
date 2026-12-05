import { expect, test, type Locator, type Page } from '@playwright/test';
import { backstageAppsLoaded } from './helpers';

// The posts about the extension blueprints of the new frontend system. Every post embeds a
// Backstage app (some two), the tests use the apps the way the posts ask their readers to.

const OVERVIEW = 'extension-blueprints';

const BLUEPRINT_POSTS = [
  'page-blueprint',
  'sub-page-blueprint',
  'plugin-header-action-blueprint',
  'plugin-wrapper-blueprint',
  'api-blueprint',
  'app-root-element-blueprint',
  'nav-content-blueprint',
  'app-root-wrapper-blueprint',
  'swappable-component-blueprint',
  'theme-blueprint',
  'icon-bundle-blueprint',
  'translation-blueprint',
  'sign-in-page-blueprint',
  'analytics-implementation-blueprint',
  'custom-extension-blueprint',
];

async function openApp(page: Page, post: string, title: string): Promise<Locator> {
  await page.goto(`/blog/${post}/`);
  const app = page.locator(`[data-backstage-app="${title}"]`);
  await expect(app.getByRole('heading', { level: 1 })).toBeVisible();
  return app;
}

function nav(app: Locator): Locator {
  return app.getByRole('navigation', { name: 'App navigation' });
}

async function navigate(app: Locator, name: string) {
  await nav(app).getByRole('link', { name }).click();
  await expect(nav(app).getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
}

test.describe('overview of the blueprints', () => {
  test('links the post of every blueprint', async ({ page }) => {
    await page.goto(`/blog/${OVERVIEW}/`);

    const hrefs = await page
      .locator('article a[href^="../"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect([...new Set(hrefs)].sort()).toEqual(BLUEPRINT_POSTS.map((post) => `../${post}/`).sort());

    await page.getByRole('link', { name: 'SubPageBlueprint' }).click();
    await expect(page).toHaveURL(/\/blog\/sub-page-blueprint\/$/);
    await expect(page.getByRole('heading', { level: 1 }).first()).toContainText('SubPageBlueprint');
  });

  for (const post of BLUEPRINT_POSTS) {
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

      await page
        .getByRole('link', { name: 'the extension blueprints of the new frontend system' })
        .click();
      await expect(page).toHaveURL(new RegExp(`/blog/${OVERVIEW}/$`));
    });
  }
});

test.describe('PageBlueprint', () => {
  test('links pages by their route refs', async ({ page }) => {
    const app = await openApp(page, 'page-blueprint', 'Pages app');

    await app.getByRole('link', { name: 'payments' }).click();
    await expect(app.getByRole('status')).toHaveText('payments is owned by team-checkout.');
    await expect(app.getByRole('heading', { level: 1 })).toHaveText('Service');

    await app.getByRole('link', { name: 'All services' }).click();
    await expect(app.getByRole('list', { name: 'Services' }).getByRole('listitem')).toHaveCount(3);
  });

  test('lists pages with an icon and applies the config of the app', async ({ page }) => {
    const app = await openApp(page, 'page-blueprint', 'Pages app');

    // The page of a single service has no icon, the about page is renamed by the config.
    await expect(nav(app).getByRole('link')).toHaveText(['Services', 'Info']);

    await navigate(app, 'Info');
    await expect(app.getByText('Its path is /info')).toBeVisible();
    // The page has no header.
    await expect(app.getByRole('heading', { level: 1 })).toHaveCount(0);
  });
});

test.describe('SubPageBlueprint', () => {
  test('renders the sub-pages of all plugins as tabs with their own paths', async ({ page }) => {
    const app = await openApp(page, 'sub-page-blueprint', 'Sub-pages app');

    await expect(app.getByRole('tab')).toHaveText(['Profile', 'Notifications', 'Billing']);
    // The page redirects to its first sub-page.
    await expect(app.getByText('This tab is the sub-page at /profile.')).toBeVisible();
    await expect(app.getByLabel('Display name')).toHaveValue('Ada');

    await app.getByRole('tab', { name: 'Billing' }).click();
    await expect(app.getByRole('status')).toHaveText('You are on the free plan.');
    await expect(app.getByText('This tab is the sub-page at /billing.')).toBeVisible();

    // The page of the sub-pages is still the current page of the app.
    await expect(nav(app).getByRole('link', { name: 'Settings' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});

test.describe('PluginHeaderActionBlueprint', () => {
  test('shows the actions of the plugin and its module on all pages', async ({ page }) => {
    const app = await openApp(page, 'plugin-header-action-blueprint', 'Header actions app');
    const builds = app.getByRole('list', { name: 'Builds' }).getByRole('listitem');
    const cancel = app.getByRole('button', { name: 'Cancel running builds' });

    await expect(builds).toHaveText(['Build #2 succeeded', 'Build #1 succeeded']);
    await expect(cancel).toBeDisabled();

    await app.getByRole('button', { name: 'Trigger build' }).click();
    await expect(builds).toHaveText([
      'Build #3 running',
      'Build #2 succeeded',
      'Build #1 succeeded',
    ]);

    await navigate(app, 'Statistics');
    await expect(app.getByRole('status')).toHaveText('1 of 3 builds are running.');
    await expect(app.getByRole('button', { name: 'Trigger build' })).toBeVisible();

    await cancel.click();
    await expect(app.getByRole('status')).toHaveText('0 of 3 builds are running.');
    await expect(cancel).toBeDisabled();
  });
});

test.describe('PluginWrapperBlueprint', () => {
  test('shares the state of the wrapper between the extensions of the plugin', async ({ page }) => {
    const app = await openApp(page, 'plugin-wrapper-blueprint', 'Plugin wrapper app');

    await expect(app.getByRole('status')).toHaveText('1 bookmarked');
    await expect(app.getByRole('checkbox', { name: 'Writing plugins' })).toBeChecked();

    await app.getByText('Utility APIs').click();
    await expect(app.getByRole('status')).toHaveText('2 bookmarked');

    await navigate(app, 'Bookmarks');
    await expect(app.getByRole('list', { name: 'Bookmarks' }).getByRole('listitem')).toHaveText([
      'Writing plugins',
      'Utility APIs',
    ]);
    await expect(app.getByRole('status')).toHaveText('2 bookmarked');
  });
});

test.describe('ApiBlueprint', () => {
  test('the module replaces one utility api of the plugin', async ({ page }) => {
    const metric = await openApp(page, 'api-blueprint', 'Trips app');
    const imperial = page.locator('[data-backstage-app="Trips app with a module"]');

    await expect(metric.getByRole('list', { name: 'Trips' }).getByRole('listitem')).toHaveText([
      'Berlin to Hamburg: 289 km',
      'Hamburg to Cologne: 425 km',
      'Cologne to Munich: 573 km',
    ]);
    await expect(metric.getByRole('status')).toHaveText('Total: 1287 km');

    await expect(imperial.getByRole('list', { name: 'Trips' }).getByRole('listitem')).toHaveText([
      'Berlin to Hamburg: 180 mi',
      'Hamburg to Cologne: 264 mi',
      'Cologne to Munich: 356 mi',
    ]);
    await expect(imperial.getByRole('status')).toHaveText('Total: 800 mi');
  });
});

test.describe('AppRootElementBlueprint', () => {
  test('renders the banner outside of the layout, on every page', async ({ page }) => {
    const app = await openApp(page, 'app-root-element-blueprint', 'Root element app');
    const banner = app.getByRole('alert');

    await expect(banner).toContainText('The app moves to a new cluster on Friday.');
    const bannerBox = (await banner.boundingBox())!;
    const navBox = (await nav(app).boundingBox())!;
    expect(bannerBox.y + bannerBox.height).toBeLessThanOrEqual(navBox.y);

    await navigate(app, 'Archive');
    await expect(banner).toContainText('The app moves to a new cluster on Friday.');

    await banner.getByRole('button', { name: 'Dismiss' }).click();
    await expect(banner).toHaveCount(0);

    await navigate(app, 'Publish');
    await app.getByLabel('Announcement').fill('Lunch is ready');
    await app.getByRole('button', { name: 'Publish' }).click();
    await expect(banner).toContainText('Lunch is ready');
    await expect(app.getByLabel('Announcement')).toHaveValue('');
  });
});

test.describe('NavContentBlueprint', () => {
  test('places two pages by hand and sorts the others', async ({ page }) => {
    const app = await openApp(page, 'nav-content-blueprint', 'Navigation app');
    const links = nav(app).getByRole('link');

    await expect(links).toHaveCount(5);
    const names = await links.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('aria-label') ?? element.textContent),
    );
    expect(names).toEqual(['Home', 'Catalog', 'Docs', 'Search', 'Settings']);
    // The home and the settings page only show their icon.
    await expect(links.first()).toHaveText('');
    await expect(links.last()).toHaveText('');
    await expect(links.first()).toHaveAttribute('aria-current', 'page');

    await navigate(app, 'Settings');
    await expect(app.getByRole('status')).toHaveText(
      'This is the settings page of the settings plugin.',
    );
    await navigate(app, 'Docs');
    await expect(app.getByRole('status')).toHaveText('This is the docs page of the docs plugin.');
  });
});

test.describe('AppRootWrapperBlueprint', () => {
  test('provides its context to all pages and renders around the layout', async ({ page }) => {
    const app = await openApp(page, 'app-root-wrapper-blueprint', 'Root wrapper app');

    await expect(app.getByRole('status')).toHaveText('The note can be changed.');
    await expect(app.getByLabel('Note')).toBeEnabled();
    await expect(app.getByRole('alert')).toHaveCount(0);

    await navigate(app, 'Mode');
    await app.getByText('Read-only mode').click();
    await expect(app.getByRole('alert')).toContainText('The app is in read-only mode.');

    await navigate(app, 'Note');
    await expect(app.getByRole('status')).toHaveText('The note can not be changed.');
    await expect(app.getByLabel('Note')).toBeDisabled();
    await expect(app.getByRole('alert')).toContainText('The app is in read-only mode.');
  });
});

test.describe('SwappableComponentBlueprint', () => {
  test('replaces the not found page and a component of the plugin', async ({ page }) => {
    const app = await openApp(page, 'swappable-component-blueprint', 'Swappable components app');

    await expect(app.getByText('There are no experiments yet. Plant the first one!')).toBeVisible();

    await app.getByRole('link', { name: 'Open a page that does not exist' }).click();
    await expect(app.getByRole('heading', { level: 1 })).toHaveText('This page took a wrong turn.');

    await app.getByRole('link', { name: 'Back to the start' }).click();
    await expect(app.getByRole('heading', { level: 1 })).toHaveText('Start');
  });

  test('replaces the progress indicator', async ({ page }) => {
    const app = await openApp(page, 'swappable-component-blueprint', 'Swappable components app');

    await nav(app).getByRole('link', { name: 'Slow' }).click();
    await expect(app.getByRole('status')).toHaveText('One moment, the page is on its way…');
    await expect(app.getByRole('status')).toHaveText('This page took a second to load.');
  });

  test('replaces the error display', async ({ page }) => {
    const app = await openApp(page, 'swappable-component-blueprint', 'Swappable components app');

    await navigate(app, 'Broken');
    await app.getByRole('button', { name: 'Throw an error' }).click();
    await expect(app.getByRole('alert')).toContainText(
      'The playground plugin failed: The experiment exploded',
    );

    await app.getByRole('button', { name: 'Try again' }).click();
    await expect(app.getByRole('alert')).toHaveCount(0);
    await expect(app.getByRole('button', { name: 'Throw an error' })).toBeVisible();
  });
});

test.describe('ThemeBlueprint', () => {
  test('replaces the light and the dark theme of the app', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    const app = await openApp(page, 'theme-blueprint', 'Themes app');
    const theme = app.locator('[data-theme-mode]').first();

    // The themes replace the default themes of the app, there are still two.
    await expect(app.getByRole('list', { name: 'Themes' }).getByRole('listitem')).toHaveText([
      'Midnight (dark)',
      'Sunrise (light)',
    ]);
    await expect(theme).toHaveAttribute('data-theme-mode', 'light');
    await expect(theme).toHaveCSS('background-color', 'rgb(255, 247, 237)');
    await expect(app.getByRole('button', { name: 'Primary' })).toHaveCSS(
      'background-color',
      'rgb(194, 65, 12)',
    );

    // The app follows the theme of the blog.
    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(theme).toHaveAttribute('data-theme-mode', 'dark');
    await expect(theme).toHaveCSS('background-color', 'rgb(30, 27, 75)');
    await expect(app.getByRole('button', { name: 'Primary' })).toHaveCSS(
      'background-color',
      'rgb(165, 180, 252)',
    );
  });
});

test.describe('IconBundleBlueprint', () => {
  test('looks up the icons of the bundle by their key', async ({ page }) => {
    const app = await openApp(page, 'icon-bundle-blueprint', 'Icons app');
    const teams = app.getByRole('list', { name: 'Teams' }).getByRole('listitem');

    await expect(teams).toHaveCount(4);
    for (const team of await teams.all()) {
      await expect(team.locator('svg')).toHaveCount(1);
    }
    await expect(teams.filter({ hasText: 'is not installed' })).toHaveText(/^Security/);

    await navigate(app, 'All icons');
    const icons = app.getByRole('list', { name: 'Icons' }).getByRole('listitem');
    await expect(app.getByRole('status')).toHaveText(`The app has ${await icons.count()} icons.`);
    for (const key of ['team:design', 'team:platform', 'team:data', 'kind:api', 'kind:component']) {
      await expect(icons.filter({ hasText: new RegExp(`^${key}$`) }).locator('svg')).toHaveCount(1);
    }
  });
});

test.describe('TranslationBlueprint', () => {
  test('translates the plugin and remembers the language', async ({ page }) => {
    const app = await openApp(page, 'translation-blueprint', 'Translations app');

    // The app replaces the greeting of the plugin, also in the default language.
    await expect(app.getByText('Rise and shine!')).toBeVisible();
    await expect(app.getByRole('status')).toHaveText('It will be sunny in Hamburg today.');
    await expect(nav(app).getByRole('link')).toHaveText(['Weather']);

    await app.getByRole('radio', { name: 'Deutsch' }).click();
    await expect(app.getByText('Guten Morgen!')).toBeVisible();
    await expect(app.getByRole('status')).toHaveText('In Hamburg wird es heute sonnig.');
    await expect(app.getByRole('heading', { level: 1 })).toHaveText('Wetter');
    await expect(nav(app).getByRole('link')).toHaveText(['Wetter']);
    await expect(app.getByRole('radiogroup', { name: 'Sprache' })).toBeVisible();

    await page.reload();
    await expect(app.getByText('Guten Morgen!')).toBeVisible();

    await app.getByRole('radio', { name: 'English' }).click();
    await expect(app.getByText('Rise and shine!')).toBeVisible();
  });
});

test.describe('SignInPageBlueprint', () => {
  test('shows the app after the sign-in, with the identity of the user', async ({ page }) => {
    const app = await openApp(page, 'sign-in-page-blueprint', 'Sign-in app');

    await expect(app.getByRole('heading', { level: 1 })).toHaveText('Who are you?');
    await expect(nav(app)).toHaveCount(0);

    await app.getByLabel('Your name').fill('Ada Lovelace');
    await app.getByRole('button', { name: 'Sign in' }).click();

    await expect(app.getByRole('status')).toHaveText('Welcome, Ada Lovelace!');
    await expect(app.getByText('The app knows you as user:default/ada-lovelace.')).toBeVisible();
    await expect(nav(app).getByRole('link')).toHaveText(['Profile']);
    await expect(app.getByLabel('Your name')).toHaveCount(0);
  });
});

test.describe('AnalyticsImplementationBlueprint', () => {
  test('receives the events of the plugin and of the framework', async ({ page }) => {
    const app = await openApp(page, 'analytics-implementation-blueprint', 'Analytics app');

    await app.getByRole('button', { name: 'Buy Coffee' }).click();
    await expect(app.getByText('1 bought')).toBeVisible();

    await navigate(app, 'Events');
    const events = app.getByRole('list', { name: 'Events' }).getByRole('listitem');
    // The event of the plugin, with the context that the framework adds.
    await expect(events.filter({ hasText: 'buy' })).toHaveText(
      'buyCoffee(3)from page:shop in drinks',
    );
    // The events of the framework.
    await expect(events.filter({ hasText: 'click' })).toContainText('Events');
    await expect(events.last()).toContainText('navigate/events');
  });
});

test.describe('custom extension blueprint', () => {
  const widgetTitles = (app: Locator) => app.getByRole('heading', { level: 2 });

  test('renders the widgets of all plugins on the dashboard', async ({ page }) => {
    const app = await openApp(page, 'custom-extension-blueprint', 'Dashboard app');

    await expect(widgetTitles(app)).toHaveText(['Welcome', 'Latest deployments', 'On call']);
    await expect(app.getByRole('list', { name: 'Deployments' }).getByRole('listitem')).toHaveText([
      'orders v42',
      'payments v17',
    ]);

    // The page of the plugin that provides the deployments widget.
    await navigate(app, 'Deployments');
    await expect(app.getByRole('list', { name: 'Deployments' }).getByRole('listitem')).toHaveCount(
      3,
    );
  });

  test('the config of the app orders, renames and turns off widgets', async ({ page }) => {
    const app = await openApp(page, 'custom-extension-blueprint', 'Dashboard app');
    const configured = page.locator('[data-backstage-app="Configured dashboard app"]');

    await expect(widgetTitles(configured)).toHaveText(['Who to call', 'Latest deployments']);

    // The wide widget fills the row, the other one half of it.
    const wide = (await configured.getByRole('listitem', { name: 'Who to call' }).boundingBox())!;
    const regular = (await configured
      .getByRole('listitem', { name: 'Latest deployments' })
      .boundingBox())!;
    expect(wide.width).toBeGreaterThan(regular.width * 2);

    // Both apps have their own widgets.
    await app.getByRole('button', { name: 'Page Grace' }).click();
    await expect(app.getByRole('status')).toHaveText('Grace is on her way.');
    await expect(configured.getByRole('status')).toHaveText('Grace is on call.');
  });
});
