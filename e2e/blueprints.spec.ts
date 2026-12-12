import { expect, test, type Locator, type Page } from '@playwright/test';
import { backstageAppsLoaded } from './helpers';

// The posts about the extension blueprints of the new frontend system. Every post embeds a
// Backstage app (some two), the tests use the apps the way the posts ask their readers to.

const OVERVIEW = 'extension-blueprints';

// The start page for developers. The overview links to it for readers who are new to plugins.
const START_PAGE = 'developing-plugins';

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
  'header-item-blueprint',
  'entity-card-blueprint',
  'entity-content-blueprint',
  'entity-content-layout-blueprint',
  'entity-header-layout-blueprint',
  'entity-context-menu-item-blueprint',
  'entity-icon-link-blueprint',
  'catalog-filter-blueprint',
  'catalog-export-config-blueprint',
  'search-result-list-item-blueprint',
  'search-filter-result-type-blueprint',
  'search-filter-blueprint',
  'home-page-widget-blueprint',
  'home-page-layout-blueprint',
  'form-field-blueprint',
  'form-decorator-blueprint',
  'scaffolder-template-filter-blueprint',
  'scaffolder-template-outputs-blueprint',
  'addon-blueprint',
  'entity-header-blueprint',
  // Posts of the series about extensions that are not created from a blueprint.
  'techdocs-empty-state',
  'app-skeleton',
  'app-extension',
  'app-root-extension',
  'app-layout-extension',
  'app-nav-extension',
  'app-routes-extension',
  // Posts about single extensions that plugins create from a blueprint.
  'catalog-page',
  'catalog-entity-page',
  'scaffolder-templates-page',
  'techdocs-reader-page',
  // Posts about the tools around the extensions.
  'app-visualizer',
  'app-extensions-config',
  // Posts about what connects the plugins of an app.
  'route-bindings',
  'conditional-extensions',
  'permissions',
  // Posts about the routes and the titles of pages.
  'routes-and-sub-routes',
  'entity-content-routes',
  'translated-titles',
];

async function openApp(page: Page, post: string, title: string): Promise<Locator> {
  await page.goto(`/blog/${post}/`);
  const app = page.locator(`[data-backstage-app="${title}"]`);
  // The documentation of the TechDocs apps has a title of its own.
  await expect(app.getByRole('heading', { level: 1 }).first()).toBeVisible();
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
    expect([...new Set(hrefs)].sort()).toEqual(
      [START_PAGE, ...BLUEPRINT_POSTS].map((post) => `../${post}/`).sort(),
    );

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

      // The link in the text of the post. The post after the overview links to it twice.
      await page
        .getByRole('article')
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
    // The list has as many icons as the text above it says. The text is there first: the
    // list is counted when the page has rendered, and not right after the click.
    const status = app.getByRole('status');
    await expect(status).toHaveText(/^The app has [1-9]\d* icons\.$/);
    const [count] = (await status.innerText()).match(/\d+/) ?? [];
    await expect(icons).toHaveCount(Number(count));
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

test.describe('header item blueprint', () => {
  const header = (app: Locator) => app.getByRole('banner', { name: 'App header' });
  const items = (app: Locator) =>
    header(app)
      .locator('[data-header-item]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-header-item')));

  test('the header has the items of the app and of two plugins', async ({ page }) => {
    const app = await openApp(page, 'header-item-blueprint', 'Header app');

    expect(await items(app)).toEqual([
      'header-item:app/logo',
      'header-item:search',
      'header-item:profile',
    ]);

    // The field of the search plugin opens the page of that plugin.
    await header(app).getByRole('searchbox', { name: 'Search' }).fill('orders');
    await page.keyboard.press('Enter');
    await expect(app.getByRole('status')).toHaveText('2 of 4 documents have "orders".');
    await expect(app.getByRole('list', { name: 'Results' }).getByRole('listitem')).toHaveCount(2);

    // The header stays on all pages. The logo leads to the start page.
    await header(app)
      .getByRole('link', { name: /Example Corp/ })
      .click();
    await expect(app.getByRole('list', { name: 'Services' })).toBeVisible();
  });

  test('the menu of the user opens the settings and signs out', async ({ page }) => {
    const app = await openApp(page, 'header-item-blueprint', 'Header app');

    await header(app).getByRole('button', { name: 'Account of Grace' }).click();
    await page.getByRole('menuitem', { name: 'Settings' }).click();
    await expect(app.getByRole('status')).toHaveText(
      'You are signed in as Grace, grace@example.com.',
    );

    await header(app).getByRole('button', { name: 'Account of Grace' }).click();
    await page.getByRole('menuitem', { name: 'Sign out' }).click();
    await expect(app.getByRole('heading', { name: 'You are signed out' })).toBeVisible();
    // The sign-in page is in the place of the layout, and with it of the header.
    await expect(header(app)).toHaveCount(0);

    await app.getByRole('button', { name: 'Sign in as Grace' }).click();
    await expect(header(app).getByRole('button', { name: 'Account of Grace' })).toBeVisible();
  });

  test('the config of the app moves an item and turns one off', async ({ page }) => {
    await openApp(page, 'header-item-blueprint', 'Header app');
    const configured = page.locator('[data-backstage-app="Configured header app"]');

    await expect(header(configured).getByRole('searchbox')).toBeVisible();
    expect(await items(configured)).toEqual(['header-item:search', 'header-item:profile']);
    await expect(header(configured).getByRole('link', { name: /Example Corp/ })).toHaveCount(0);
  });
});

// The apps of the posts about the catalog have the catalog plugin, with a catalog in memory.

/** The title of the entity whose page the app shows. */
function entityTitle(app: Locator): Locator {
  return app.getByRole('main').getByRole('heading', { level: 2 }).first();
}

function card(app: Locator, title: string): Locator {
  return app.getByRole('heading', { level: 3, name: title });
}

async function openCatalog(app: Locator) {
  await navigate(app, 'Catalog');
  await expect(app.getByRole('heading', { name: /^All Components/ }).first()).toBeVisible();
}

async function openEntity(app: Locator, title: string) {
  await app.getByRole('link', { name: title }).first().click();
  await expect(entityTitle(app)).toHaveText(title);
}

test.describe('EntityCardBlueprint', () => {
  test('adds cards to the overview of the entities that match their filter', async ({ page }) => {
    const app = await openApp(page, 'entity-card-blueprint', 'Entity cards app');

    await expect(entityTitle(app)).toHaveText('Shop frontend');
    await expect(app.getByText('99.95 %')).toBeVisible();
    await expect(app.getByRole('link', { name: '#shop-frontend' })).toHaveAttribute(
      'href',
      'https://chat.example.com/channels/shop-frontend',
    );

    // The card of the type `info` is in the column of the about card.
    const about = (await card(app, 'About').boundingBox())!;
    const chat = (await card(app, 'Chat').boundingBox())!;
    const uptime = (await card(app, 'Uptime').boundingBox())!;
    expect(chat.x).toBeCloseTo(about.x, 0);
    expect(uptime.x).toBeLessThan(about.x);

    await openEntity(app, 'Shop API');
    await expect(app.getByText('99.99 %')).toBeVisible();

    // The invoice worker has none of the annotations.
    await openEntity(app, 'Invoice worker');
    await expect(card(app, 'About')).toBeVisible();
    await expect(card(app, 'Uptime')).toHaveCount(0);
    await expect(card(app, 'Chat')).toHaveCount(0);
  });
});

test.describe('EntityContentBlueprint', () => {
  const tabs = (app: Locator) => app.getByRole('navigation', { name: 'Content navigation' });

  test('adds tabs and a group of tabs to the page of an entity', async ({ page }) => {
    const app = await openApp(page, 'entity-content-blueprint', 'Entity contents app');

    await expect(tabs(app).getByRole('listitem')).toHaveText([
      'Overview',
      'Documentation',
      'Deployments',
    ]);

    await tabs(app).getByRole('link', { name: 'Deployments' }).click();
    await expect(app.getByRole('list', { name: 'Deployments' }).getByRole('listitem')).toHaveText([
      'v128 to production, 2 hours ago',
      'v127 to production, yesterday',
    ]);

    // The contents of a group are in a menu.
    await tabs(app).getByRole('button', { name: 'Documentation' }).click();
    await expect(page.getByRole('menuitemradio')).toHaveText(['Decisions', 'Runbook']);
    await page.getByRole('menuitemradio', { name: 'Runbook' }).click();
    await expect(app.getByRole('heading', { name: 'Runbook of Shop frontend' })).toBeVisible();
  });

  test('leaves out the contents that are not for the entity', async ({ page }) => {
    const app = await openApp(page, 'entity-content-blueprint', 'Entity contents app');

    await openCatalog(app);
    await openEntity(app, 'Invoice worker');
    await expect(tabs(app).getByRole('listitem')).toHaveText(['Overview', 'Documentation']);
  });
});

test.describe('EntityContentLayoutBlueprint', () => {
  test('arranges the cards of services, and only of services', async ({ page }) => {
    const app = await openApp(page, 'entity-content-layout-blueprint', 'Entity layout app');

    await expect(entityTitle(app)).toHaveText('Shop API');
    await expect(app.getByRole('heading', { name: 'Facts' })).toBeVisible();

    // The info cards are in a row, above the other cards.
    const about = (await card(app, 'About').boundingBox())!;
    const links = (await card(app, 'Links').boundingBox())!;
    const dependencies = (await card(app, 'Depends on components').boundingBox())!;
    expect(links.x).toBeGreaterThan(about.x);
    expect(Math.abs(links.y - about.y)).toBeLessThan(40);
    expect(dependencies.y).toBeGreaterThan(about.y);

    // A website has the layout of the catalog plugin.
    await openCatalog(app);
    await openEntity(app, 'Shop frontend');
    await expect(card(app, 'About')).toBeVisible();
    await expect(app.getByRole('heading', { name: 'Facts' })).toHaveCount(0);
  });
});

test.describe('EntityHeaderLayoutBlueprint', () => {
  test('replaces the header of experimental entities', async ({ page }) => {
    const app = await openApp(page, 'entity-header-layout-blueprint', 'Entity header app');

    await expect(entityTitle(app)).toHaveText('Invoice worker');
    await expect(app.getByText('This is an experiment')).toBeVisible();
    await expect(
      app.getByRole('navigation', { name: 'Content navigation' }).getByRole('link'),
    ).toHaveText(['Overview']);
    // The star and the menu are parts of the header of the catalog plugin.
    await expect(app.getByRole('button', { name: 'More actions' })).toHaveCount(0);

    await openCatalog(app);
    await openEntity(app, 'Shop API');
    await expect(app.getByText('This is an experiment')).toHaveCount(0);
    await expect(app.getByRole('button', { name: 'More actions' })).toBeVisible();
  });
});

test.describe('EntityContextMenuItemBlueprint', () => {
  test('adds a link and an action to the menu of an entity', async ({ page }) => {
    const app = await openApp(page, 'entity-context-menu-item-blueprint', 'Entity menu app');

    await app.getByRole('button', { name: 'More actions' }).click();
    // The item to unregister the entity is turned off by the app.
    await expect(page.getByRole('menuitem')).toHaveText([
      'Inspect entity',
      'Copy entity URL',
      'Open #shop-frontend',
      'Page the owner',
    ]);
    await expect(page.getByRole('menuitem', { name: 'Open #shop-frontend' })).toHaveAttribute(
      'href',
      'https://chat.example.com/channels/shop-frontend',
    );

    await page.getByRole('menuitem', { name: 'Page the owner' }).click();
    await expect(app.getByText('Paged the owner of Shop frontend')).toBeVisible();
  });

  test('filters and disables the items for other entities', async ({ page }) => {
    const app = await openApp(page, 'entity-context-menu-item-blueprint', 'Entity menu app');

    await openEntity(app, 'Shop API');
    await openEntity(app, 'Invoice worker');
    await app.getByRole('button', { name: 'More actions' }).click();
    await expect(page.getByRole('menuitem')).toHaveText([
      'Inspect entity',
      'Copy entity URL',
      'Page the owner',
    ]);
    await expect(page.getByRole('menuitem', { name: 'Page the owner' })).toBeDisabled();
  });
});

test.describe('EntityIconLinkBlueprint', () => {
  test('adds links to the about card, with the label of the config', async ({ page }) => {
    const app = await openApp(page, 'entity-icon-link-blueprint', 'Entity links app');

    await expect(app.getByRole('link', { name: 'Metrics' })).toHaveAttribute(
      'href',
      'https://dashboards.example.com/d/shop-frontend',
    );
    await expect(app.getByRole('link', { name: 'Chat' })).toHaveAttribute(
      'href',
      'https://chat.example.com/channels/shop-frontend',
    );
    // The link of the catalog plugin is turned off.
    await expect(app.getByText('View Source')).toHaveCount(0);

    await openEntity(app, 'Shop API');
    await openEntity(app, 'Invoice worker');
    await expect(app.getByRole('link', { name: 'Metrics' })).toBeVisible();
    await expect(app.getByRole('link', { name: 'Chat' })).toHaveCount(0);
  });
});

test.describe('CatalogFilterBlueprint', () => {
  test('adds a filter that changes the query of the list', async ({ page }) => {
    const app = await openApp(page, 'catalog-filter-blueprint', 'Catalog filters app');
    // The rows with an entity have links, to the entity and to its owner.
    const rows = app.getByRole('row').filter({ has: page.getByRole('link') });

    await expect(rows).toHaveCount(3);

    await app.getByText('With a chat channel').click();
    await expect(rows).toHaveCount(2);
    await expect(app.getByRole('link', { name: 'Invoice worker' })).toHaveCount(0);

    await app.getByText('With a chat channel').click();
    await expect(rows).toHaveCount(3);
  });
});

test.describe('CatalogExportConfigBlueprint', () => {
  test('exports the list in the format and with the columns of the module', async ({ page }) => {
    // Chromium would ask where to save the file. Without the file picker the catalog plugin
    // downloads it, like it does in other browsers.
    await page.addInitScript(() => {
      delete (window as { showSaveFilePicker?: unknown }).showSaveFilePicker;
    });
    const app = await openApp(page, 'catalog-export-config-blueprint', 'Catalog export app');

    await app.getByRole('button', { name: 'Export selection' }).click();
    const dialog = page.getByRole('dialog', { name: 'Export catalog selection' });
    await expect(dialog.getByRole('checkbox')).toHaveCount(4);
    await dialog.getByText('Owner').click();

    await dialog.getByRole('button', { name: 'Format' }).click();
    await page.getByRole('option', { name: 'Markdown' }).click();

    const download = page.waitForEvent('download');
    await dialog.getByRole('button', { name: 'Confirm' }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe('catalog-export.md');

    const chunks: Buffer[] = [];
    for await (const chunk of await file.createReadStream()) chunks.push(chunk as Buffer);
    expect(Buffer.concat(chunks).toString()).toBe(
      [
        '| Title | Type | Lifecycle |',
        '| --- | --- | --- |',
        '| Shop frontend | website | production |',
        '| Shop API | service | production |',
        '| Invoice worker | service | experimental |',
        '',
      ].join('\n'),
    );
  });
});

// The apps of the posts about the search have the search plugin, with an index in memory.

function results(app: Locator): Locator {
  return app.getByRole('article').getByRole('listitem');
}

test.describe('SearchResultListItemBlueprint', () => {
  test('renders the results of its type', async ({ page }) => {
    const app = await openApp(page, 'search-result-list-item-blueprint', 'Search results app');

    await expect(results(app)).toHaveCount(5);
    await expect(results(app).nth(3)).toContainText('Question from the FAQ, result 4');

    await app.getByRole('textbox', { name: 'Search' }).fill('invoice');
    await expect(results(app)).toHaveCount(2);
    // The item of the catalog plugin, and the item of the post.
    await expect(results(app).first()).toContainText('Kind: Component');
    await expect(results(app).last()).toContainText('Question from the FAQ, result 2');

    await results(app).last().getByRole('link').click();
    await expect(app.getByRole('heading', { level: 1 })).toHaveText('FAQ');
  });
});

test.describe('SearchFilterResultTypeBlueprint', () => {
  test('adds a type that limits the search to the questions', async ({ page }) => {
    const app = await openApp(page, 'search-filter-result-type-blueprint', 'Search types app');
    const types = app.getByRole('navigation', { name: 'filter by type' });

    await expect(types.getByRole('button')).toHaveText([
      /All5 results/,
      /Software Catalog3 results/,
      /FAQ2 results/,
    ]);

    await types.getByRole('button', { name: /FAQ/ }).click();
    await expect(results(app)).toHaveCount(2);
    await expect(results(app).first()).toContainText('How do I deploy the shop?');
  });
});

test.describe('SearchFilterBlueprint', () => {
  test('adds a filter for a field of all documents', async ({ page }) => {
    const app = await openApp(page, 'search-filter-blueprint', 'Search filters app');

    await expect(results(app)).toHaveCount(5);

    // The select for the owner is the last one, after the filters of the search plugin.
    await app.getByRole('button', { name: 'All', exact: true }).last().click();
    await page.getByRole('option', { name: 'team-backend' }).click();
    await expect(results(app)).toHaveCount(3);
    await expect(results(app).getByRole('link')).toHaveText([
      'Shop API',
      'Invoice worker',
      'Who do I ask about invoices?',
    ]);

    // The questions have no lifecycle.
    await app.getByRole('checkbox', { name: 'production' }).check();
    await expect(results(app).getByRole('link')).toHaveText(['Shop API']);
  });
});

// The apps of the posts about the home page have the home plugin. Its page has no header, the
// apps are ready when the widgets are there.

async function openHome(page: Page, post: string, title: string): Promise<Locator> {
  await page.goto(`/blog/${post}/`);
  const app = page.locator(`[data-backstage-app="${title}"]`);
  await expect(app.getByText('Hello, guest!')).toBeVisible();
  return app;
}

test.describe('HomePageWidgetBlueprint', () => {
  test('shows the widgets of the config, with their actions', async ({ page }) => {
    const app = await openHome(page, 'home-page-widget-blueprint', 'Home widgets app');

    await expect(app.getByText('Team Backend: Noah')).toBeVisible();
    await expect(app.getByText('Mia hosts the standup today.')).toBeVisible();
    // The toolkit is a widget of the app, and not in the config of the page.
    await expect(app.getByText('Toolkit')).toHaveCount(0);

    await app.getByRole('button', { name: 'Pick the next host' }).click();
    await expect(app.getByText('Noah hosts the standup today.')).toBeVisible();
  });

  test('users add widgets and change settings, the page keeps both', async ({ page }) => {
    const app = await openHome(page, 'home-page-widget-blueprint', 'Home widgets app');

    await app.getByRole('button', { name: 'Edit' }).click();
    await app.getByRole('button', { name: 'Add widget' }).click();
    // The dialogs are rendered outside of the app. Widgets that are turned off are not offered.
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('button')).toHaveText([
      /^Toolkit/,
      /^On call/,
      /^Standup/,
      /^Welcome/,
    ]);
    await dialog.getByRole('button', { name: /^Toolkit/ }).click();
    await expect(app.getByRole('link', { name: /Astro/ })).toBeVisible();

    // Only the welcome widget has a schema for settings.
    await app.getByRole('button', { name: 'Edit settings' }).click();
    await dialog.getByRole('button', { name: /Greeting/ }).click();
    await page.getByRole('option', { name: 'Moin' }).click();
    await dialog.getByLabel('Team').fill('Team Web');
    await dialog.getByRole('button', { name: 'Submit' }).click();
    await app.getByRole('button', { name: 'Save' }).click();
    await expect(app.getByText('Moin, Team Web!')).toBeVisible();

    await page.reload();
    await expect(app.getByText('Moin, Team Web!')).toBeVisible();
    await expect(app.getByRole('link', { name: /Astro/ })).toBeVisible();

    await app.getByRole('button', { name: 'Edit' }).click();
    await app.getByRole('button', { name: 'Restore defaults' }).click();
    await app.getByRole('button', { name: 'Save' }).click();
    await expect(app.getByText('Hello, guest!')).toBeVisible();
    await expect(app.getByText('Toolkit')).toHaveCount(0);
  });
});

test.describe('HomePageLayoutBlueprint', () => {
  test('replaces the grid of the home page with the layout of the module', async ({ page }) => {
    const app = await openHome(page, 'home-page-layout-blueprint', 'Home layout app');

    await expect(app.getByRole('heading', { level: 1 })).toHaveText('Home of the shop teams');
    await expect(app.getByRole('button', { name: 'Edit' })).toHaveCount(0);

    // The widgets of the config, in the cells of the config.
    await expect(app.locator('section')).toHaveCount(4);
    const [welcome, onCall, standup, toolkit] = await Promise.all(
      ['Welcome', 'On call', 'Standup', 'Toolkit'].map(async (name) => {
        const box = await app.getByRole('region', { name, exact: true }).boundingBox();
        return box!;
      }),
    );
    expect(onCall.y).toBe(welcome.y);
    expect(onCall.x).toBeGreaterThan(welcome.x + welcome.width);
    expect(standup.y).toBeGreaterThan(welcome.y + welcome.height);
    expect(toolkit.y).toBe(standup.y);
    // A row is as high as its highest widget.
    expect(toolkit.height).toBe(standup.height);

    await app.getByRole('button', { name: 'Pick the next host' }).click();
    await expect(app.getByText('Noah hosts the standup today.')).toBeVisible();
  });
});

// The apps of the posts about the scaffolder have the scaffolder plugin, with an API that
// completes every task right away.

async function review(app: Locator) {
  await app.getByRole('button', { name: 'Review' }).click();
  await expect(app.getByRole('button', { name: 'Create' })).toBeVisible();
}

async function create(app: Locator) {
  await app.getByRole('button', { name: 'Create' }).click();
  await expect(app.getByText('Finished step Create the repository')).toBeVisible();
}

test.describe('FormFieldBlueprint', () => {
  test('renders and validates the property of a template', async ({ page }) => {
    const app = await openApp(page, 'form-field-blueprint', 'Form fields app');

    await app.getByLabel('Name').fill('Orders API');
    // The description of the field has the prefix from the options of the template.
    await expect(app.getByText('example/Orders API')).toBeVisible();
    await app.getByRole('button', { name: 'Review' }).click();
    await expect(app.getByText('Use lowercase letters, digits and dashes.').first()).toBeVisible();
    await expect(app.getByText('The name has to start with shop-').first()).toBeVisible();

    await app.getByLabel('Name').fill('shop-orders');
    await review(app);
    await create(app);
    await expect(app.getByRole('link', { name: /Repository/ })).toHaveAttribute(
      'href',
      'https://github.com/example/shop-orders',
    );
    await expect(app.getByText('repo=shop-orders')).toBeVisible();
  });

  test('a new step of the form does not scroll the post', async ({ page }) => {
    const app = await openApp(page, 'form-field-blueprint', 'Form fields app');

    await app.getByLabel('Name').fill('shop-orders');
    await page.evaluate(() => window.scrollTo(0, 150));
    await review(app);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  });
});

test.describe('FormDecoratorBlueprint', () => {
  test('adds a value and a secret after the review', async ({ page }) => {
    const app = await openApp(page, 'form-decorator-blueprint', 'Form decorators app');

    await review(app);
    await expect(app.getByText('shop-orders')).toBeVisible();
    await expect(app.getByText('user:default/guest')).toHaveCount(0);

    await create(app);
    await expect(app.getByText('Requested by user:default/guest', { exact: true })).toBeVisible();
    // The step got the secret, the log does not show it.
    await expect(app.getByText('"token":"***"')).toBeVisible();
  });
});

test.describe('ScaffolderTemplateFilterBlueprint', () => {
  test('hides the experimental template until the viewer asks for it', async ({ page }) => {
    const app = await openApp(page, 'scaffolder-template-filter-blueprint', 'Template filters app');
    const choose = app.getByRole('button', { name: 'Choose' });

    await expect(choose).toHaveCount(2);
    await expect(app.getByText('New worker')).toHaveCount(0);

    await app.getByText('Experimental templates').click();
    await expect(choose).toHaveCount(3);
    await expect(app.getByText('New worker')).toBeVisible();

    await app.getByText('Experimental templates').click();
    await expect(choose).toHaveCount(2);
  });
});

test.describe('scaffolderTemplateOutputsBlueprint', () => {
  test('renders the output of the tasks of one template', async ({ page }) => {
    const app = await openApp(
      page,
      'scaffolder-template-outputs-blueprint',
      'Template outputs app',
    );
    const nextSteps = app.getByRole('list', { name: 'Next steps' }).getByRole('listitem');

    await review(app);
    await create(app);
    await expect(app.getByRole('heading', { name: 'Your service is ready' })).toBeVisible();
    await expect(nextSteps).toHaveText([
      '1. Clone the repository of shop-orders',
      '2. Add the service to the on-call schedule',
    ]);
    // The links of the output are links of the component, not the buttons of the scaffolder.
    await expect(app.getByRole('button', { name: 'Pipeline' })).toHaveCount(0);

    await app.getByRole('tab', { name: 'Templates' }).click();
    await app.getByRole('button', { name: 'Choose' }).last().click();
    await review(app);
    await create(app);
    await expect(app.getByRole('heading', { level: 2, name: 'New website' })).toBeVisible();
    await expect(app.getByRole('button', { name: 'Pipeline' })).toBeVisible();
    await expect(nextSteps).toHaveCount(0);
  });
});

test.describe('AddonBlueprint', () => {
  test('renders an addon above the page and one that changes the page', async ({ page }) => {
    const app = await openApp(page, 'addon-blueprint', 'TechDocs addons app');

    const article = app.locator('article.md-typeset');
    await expect(article.getByRole('heading', { level: 1 })).toHaveText('Shop API');
    await expect(app.getByRole('status')).toHaveText('84 words, about 1 min to read');
    await expect(article.getByRole('heading', { level: 2 })).toHaveText([
      '1. Getting started',
      '2. Getting help',
    ]);

    // Another page of the documentation is rendered into the same reader.
    await app.getByRole('link', { name: 'Deployments' }).click();
    await expect(article.getByRole('heading', { level: 1 })).toHaveText('Deployments');
    await expect(app.getByRole('status')).toHaveText('34 words, about 1 min to read');
    await expect(article.getByRole('heading', { level: 2 })).toHaveText(['1. Rollbacks']);
    await expect(page).toHaveURL(/\/blog\/addon-blueprint\/$/);
  });

  test('a page of the documentation does not scroll the post', async ({ page }) => {
    const app = await openApp(page, 'addon-blueprint', 'TechDocs addons app');
    const article = app.locator('article.md-typeset');
    await expect(article.getByRole('heading', { level: 2 })).toHaveCount(2);

    // The reader of TechDocs scrolls the window to the top for a new page.
    await page.evaluate(() => window.scrollTo({ top: 400 }));
    // Not `click()`: when its first try fails, Playwright scrolls the link to another place
    // of the window for the next one, and that is not a scroll of the reader.
    await app.getByRole('link', { name: 'Deployments' }).dispatchEvent('click');
    await expect(article.getByRole('heading', { level: 1 })).toHaveText('Deployments');
    await expect(app.getByRole('status')).toHaveText('34 words, about 1 min to read');
    // It scrolls a moment after the page is there.
    await page.waitForTimeout(500);

    expect(await page.evaluate(() => window.scrollY)).toBe(400);
  });

  test('the addons are used in the tab of the entity page as well', async ({ page }) => {
    const app = await openApp(page, 'addon-blueprint', 'TechDocs addons app');

    await navigate(app, 'Catalog');
    await app.getByRole('link', { name: 'Shop API' }).first().click();
    await app.getByText('TechDocs', { exact: true }).click();

    await expect(app.getByRole('status')).toHaveText('84 words, about 1 min to read');
    await expect(app.getByRole('heading', { level: 2, name: '2. Getting help' })).toBeVisible();
  });
});

test.describe('TechDocs empty state', () => {
  test('replaces the message for an entity without documentation', async ({ page }) => {
    const app = await openApp(page, 'techdocs-empty-state', 'TechDocs empty state app');

    await expect(
      app.getByRole('heading', { level: 2, name: 'Shop frontend has no documentation yet' }),
    ).toBeVisible();
    await expect(app.getByRole('list', { name: 'Steps' }).getByRole('listitem')).toHaveCount(3);
    await expect(app.getByText('Missing Annotation')).toHaveCount(0);

    await app.getByRole('link', { name: 'See the documentation of the Shop API' }).click();
    await expect(app.getByRole('heading', { level: 2, name: 'Getting started' })).toBeVisible();
  });

  test('an entity with documentation shows it in the tab', async ({ page }) => {
    const app = await openApp(page, 'techdocs-empty-state', 'TechDocs empty state app');

    await navigate(app, 'Catalog');
    await app.getByRole('link', { name: 'Shop API' }).first().click();
    await app.getByText('TechDocs', { exact: true }).click();

    await expect(app.getByRole('heading', { level: 2, name: 'Getting started' })).toBeVisible();
    await expect(app.getByText('has no documentation yet')).toHaveCount(0);
  });
});

test.describe('EntityHeaderBlueprint', () => {
  test('replaces the header of experimental entities, on the older entity page', async ({
    page,
  }) => {
    const app = await openApp(page, 'entity-header-blueprint', 'Older entity header app');

    await expect(entityTitle(app)).toHaveText('Invoice worker');
    await expect(app.getByText('This is an experiment')).toBeVisible();
    // The older page renders its tabs itself, the current one has links in its header.
    await expect(app.getByRole('tab')).toHaveText(['Overview']);
    await expect(app.getByRole('navigation', { name: 'Content navigation' })).toHaveCount(0);
    await expect(app.getByRole('button', { name: 'More actions' })).toHaveCount(0);

    await openCatalog(app);
    await openEntity(app, 'Shop API');
    await expect(app.getByText('This is an experiment')).toHaveCount(0);
    await expect(app.getByRole('tab')).toHaveCount(0);
    await expect(
      app.getByRole('navigation', { name: 'Content navigation' }).getByRole('link'),
    ).toHaveText(['Overview']);
    await expect(app.getByRole('button', { name: 'More actions' })).toBeVisible();
  });
});

test.describe('app skeleton', () => {
  test('shows the five extensions of the running app and what is attached to them', async ({
    page,
  }) => {
    const app = await openApp(page, 'app-skeleton', 'App skeleton app');

    const extension = (id: string) => app.locator(`section[aria-label="${id}"]`);
    const attached = (id: string, input: string) =>
      extension(id).getByRole('list', { name: `${id} ${input}`, exact: true });

    for (const id of ['app', 'app/root', 'app/layout', 'app/nav', 'app/routes']) {
      await expect(extension(id)).toBeVisible();
    }
    // The skeleton is nested the way the extensions are attached to each other.
    await expect(attached('app', 'root').locator('section[aria-label="app/root"]')).toBeVisible();
    await expect(
      attached('app/root', 'children').locator('section[aria-label="app/layout"]'),
    ).toBeVisible();
    await expect(
      attached('app/layout', 'nav').locator('section[aria-label="app/nav"]'),
    ).toBeVisible();
    await expect(
      attached('app/layout', 'content').locator('section[aria-label="app/routes"]'),
    ).toBeVisible();

    await expect(attached('app/routes', 'routes').getByRole('listitem')).toHaveText([
      'page:skeleton',
    ]);
    await expect(attached('app/nav', 'content').getByRole('listitem')).toHaveText([
      'nav-content:app',
    ]);
    await expect(attached('app/root', 'elements').getByRole('listitem')).toContainText([
      'app-root-element:app/alert-display',
    ]);
  });
});

test.describe('app', () => {
  test('renders what the override adds around the whole app, the sign-in page included', async ({
    page,
  }) => {
    const app = await openApp(page, 'app-extension', 'App extension app');
    const bar = app.getByRole('status', { name: 'Environment' });

    await expect(app.getByRole('heading', { level: 1 })).toHaveText('Who are you?');
    await expect(bar).toHaveText('Test environment');

    await app.getByLabel('Your name').fill('Ada Lovelace');
    await app.getByRole('button', { name: 'Sign in' }).click();

    await expect(app.getByText('Welcome, Ada Lovelace!')).toBeVisible();
    await expect(bar).toHaveText('Test environment');
  });
});

test.describe('app/root', () => {
  test('renders its elements always, and its wrappers after the sign-in', async ({ page }) => {
    const app = await openApp(page, 'app-root-extension', 'App root app');
    const note = app.getByRole('note', { name: 'Support' });
    const session = app.getByRole('status', { name: 'Session' });

    await expect(app.getByRole('heading', { level: 1 })).toHaveText('Who are you?');
    await expect(note).toHaveText('Questions? Ask in #portal-support');
    await expect(session).toHaveCount(0);
    await expect(nav(app)).toHaveCount(0);

    await app.getByLabel('Your name').fill('Ada Lovelace');
    await app.getByRole('button', { name: 'Sign in' }).click();

    await expect(session).toHaveText('Signed in as Ada Lovelace');
    await expect(note).toBeVisible();
    await expect(nav(app).getByRole('link')).toHaveText(['Profile']);
  });
});

test.describe('app/layout', () => {
  test('places the navigation and the content in the layout of the override', async ({ page }) => {
    const app = await openApp(page, 'app-layout-extension', 'App layout app');
    const bar = app.getByRole('contentinfo');

    // The navigation is in the bar, and the bar comes after the content.
    await expect(bar.getByRole('navigation', { name: 'App navigation' })).toBeVisible();
    await expect(bar).toContainText('App layout app');
    const content = await app.getByRole('list', { name: 'Services' }).boundingBox();
    const barBox = await bar.boundingBox();
    expect(barBox!.y).toBeGreaterThan(content!.y + content!.height);

    await navigate(app, 'About');
    await expect(app.getByText('Its path is /about')).toBeVisible();
    await expect(bar.getByRole('link')).toHaveText(['Services', 'About']);
  });
});

test.describe('app/nav', () => {
  test('keeps the navigation of the pages and adds links to other sites', async ({ page }) => {
    const app = await openApp(page, 'app-nav-extension', 'App nav app');

    await expect(nav(app).getByRole('link')).toHaveText(['Services', 'About']);
    const sites = app.getByRole('navigation', { name: 'Other sites' }).getByRole('link');
    await expect(sites).toHaveText(['Docs', 'Plugins']);
    await expect(sites.first()).toHaveAttribute('href', 'https://backstage.io/docs');
    await expect(sites.first()).toHaveAttribute('target', '_blank');

    await navigate(app, 'About');
    await expect(app.getByText('Its path is /about')).toBeVisible();
    await expect(sites).toHaveText(['Docs', 'Plugins']);
  });
});

test.describe('app/routes', () => {
  test('redirects the paths of its config, with their parameters', async ({ page }) => {
    const app = await openApp(page, 'app-routes-extension', 'App routes app');
    const links = app.getByRole('list', { name: 'Old links' });

    await links.getByRole('link', { name: '/svc/payments' }).click();
    await expect(app.getByRole('status')).toHaveText('payments is owned by team-checkout.');
    await expect(app.getByRole('heading', { level: 1 })).toHaveText('Service');

    await navigate(app, 'Old links');
    await links.getByRole('link', { name: '/info' }).click();
    await expect(app.getByText('Its path is /about')).toBeVisible();
    await expect(nav(app).getByRole('link', { name: 'About' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('renders the not found page for a path without a page and without a redirect', async ({
    page,
  }) => {
    const app = await openApp(page, 'app-routes-extension', 'App routes app');

    await app.getByRole('link', { name: '/team/checkout' }).click();
    await expect(app.getByText('PAGE NOT FOUND')).toBeVisible();
    await expect(nav(app).getByRole('link')).toHaveText(['Services', 'About', 'Old links']);
  });
});

test.describe('page:catalog', () => {
  // The rows with an entity have links, to the entity and to its owner.
  const rows = (app: Locator) => app.getByRole('row').filter({ has: app.page().getByRole('link') });

  test('loads the entities in pages of the size of its config', async ({ page }) => {
    const app = await openApp(page, 'catalog-page', 'Catalog pages app');

    await expect(rows(app)).toHaveCount(2);
    await expect(app.getByText('1-2 of 3').filter({ visible: true })).toBeVisible();

    // The list is not done when its first rows appear: it still loads again for a moment.
    // A change of the page in that time can end with the rows of the first page.
    await backstageAppsLoaded(page);
    await app.getByRole('button', { name: 'Next Page' }).click();
    await expect(rows(app)).toHaveCount(1);
    await expect(app.getByText('3-3 of 3').filter({ visible: true })).toBeVisible();
    await expect(app.getByRole('link', { name: 'Shop frontend' })).toBeVisible();
  });

  test('renders the list of the override at the path and the route of the catalog', async ({
    page,
  }) => {
    const app = await openApp(page, 'catalog-page', 'Catalog tiles app');
    const tiles = app.getByRole('list', { name: 'Components' }).getByRole('listitem');

    await expect(tiles).toHaveCount(3);
    await expect(tiles.first()).toContainText('Shop frontend');
    await expect(tiles.first()).toContainText('website, production');
    await expect(app.getByRole('table')).toHaveCount(0);
    await expect(nav(app).getByRole('link', { name: 'Catalog' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    // The pages of the entities are the ones of the catalog plugin.
    await tiles.getByRole('link', { name: 'Shop API' }).click();
    await expect(entityTitle(app)).toHaveText('Shop API');

    await navigate(app, 'Catalog');
    await expect(tiles).toHaveCount(3);
  });
});

test.describe('page:catalog/entity', () => {
  const tabs = (app: Locator) => app.getByRole('navigation', { name: 'Content navigation' });

  test('groups the tabs by the groups of its config', async ({ page }) => {
    const app = await openApp(page, 'catalog-entity-page', 'Entity page app');

    await expect(tabs(app).getByRole('listitem')).toHaveText(['Overview', 'Delivery', 'Guides']);

    // A content that the config moved, and one that came by the alias of the group.
    await tabs(app).getByRole('button', { name: 'Delivery' }).click();
    await expect(page.getByRole('menuitemradio')).toHaveText(['Deployments', 'Pipelines']);
    await page.getByRole('menuitemradio', { name: 'Pipelines' }).click();
    await expect(app.getByText('The last pipeline of Shop frontend passed.')).toBeVisible();

    // The contents of this group keep the order of their plugin.
    await tabs(app).getByRole('button', { name: 'Guides' }).click();
    await expect(page.getByRole('menuitemradio')).toHaveText(['Runbook', 'Decisions']);
  });

  test('shows a group with one content as a regular tab', async ({ page }) => {
    const app = await openApp(page, 'catalog-entity-page', 'Entity page app');

    await openCatalog(app);
    // The deployments are only for components in production.
    await openEntity(app, 'Invoice worker');
    await expect(tabs(app).getByRole('listitem')).toHaveText(['Overview', 'Pipelines', 'Guides']);
  });
});

test.describe('sub-page:scaffolder/templates', () => {
  test('groups the templates and leaves out the ones that its filter rejects', async ({ page }) => {
    const app = await openApp(page, 'scaffolder-templates-page', 'Template groups app');

    await expect(app.getByRole('heading', { level: 2, name: /^For the/ })).toHaveText([
      'For the backend',
      'For the frontend',
    ]);
    await expect(app.getByRole('button', { name: 'Choose' })).toHaveCount(2);
    await expect(app.getByText('New service')).toBeVisible();
    await expect(app.getByText('New website')).toBeVisible();
    await expect(app.getByText('New worker')).toHaveCount(0);
    await expect(app.getByText('Other Templates')).toHaveCount(0);
  });
});

test.describe('page:techdocs/reader', () => {
  test('renders the documentation without the header and the search', async ({ page }) => {
    const app = await openApp(page, 'techdocs-reader-page', 'TechDocs reader app');

    const article = app.locator('article.md-typeset');
    await expect(article.getByRole('heading', { level: 1 })).toHaveText('Shop API');
    await expect(app.getByText('Lifecycle:')).toBeVisible();
    await expect(app.getByPlaceholder('Search docs')).toHaveCount(0);
    // Only the documentation has a heading with the title, the page has none.
    await expect(app.getByRole('heading', { name: 'Shop API' })).toHaveCount(1);
  });

  test('the list of the documentation starts with all of it', async ({ page }) => {
    const app = await openApp(page, 'techdocs-reader-page', 'TechDocs reader app');

    await navigate(app, 'Docs');
    await expect(app.getByRole('heading', { name: 'All (1)' })).toBeVisible();
    await expect(app.getByRole('link', { name: 'Shop API' })).toBeVisible();
  });
});

test.describe('app visualizer', () => {
  test('shows the extensions of the app, with their inputs and their outputs', async ({ page }) => {
    const app = await openApp(page, 'app-visualizer', 'App visualizer app');

    await expect(app.getByRole('tab')).toHaveText(['Tree', 'Detailed', 'Text']);
    await expect(app.getByRole('tab', { name: 'Text' })).toHaveAttribute('aria-selected', 'true');
    // The pages of both plugins of the app, and the page of the visualizer with its tabs.
    for (const id of ['page:services/about', 'sub-page:app-visualizer/text']) {
      await expect(app.getByText(`<${id}/>`, { exact: true })).toBeVisible();
    }
    await expect(app.getByText('<app/routes>', { exact: true })).toBeVisible();

    await app.getByText('Show Outputs').click();
    await expect(
      app.getByText('<theme:app/light out="core.theme.theme"/>', { exact: true }),
    ).toBeVisible();

    await app.getByRole('tab', { name: 'Detailed' }).click();
    await expect(app.getByText('page:services/about', { exact: true })).toBeVisible();
    await expect(app.getByText('Utility API', { exact: true })).toBeVisible();
    await expect(app.getByRole('button', { name: 'Copy as JSON' })).toBeVisible();
  });
});

test.describe('app.extensions', () => {
  const POST = 'app-extensions-config';
  const TITLE = 'Extensions config app';
  const tabs = (app: Locator) => app.getByRole('tab');

  async function choose(page: Page, label: string): Promise<Locator> {
    await page.getByRole('button', { name: label, exact: true }).click();
    await expect(page.getByRole('button', { name: label, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    return page.locator(`[data-backstage-app="${TITLE}"]`);
  }

  test('starts with the app as its plugins define it', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await expect(page.getByLabel('app-config.yaml')).toHaveText('app:\n  extensions: []');
    await expect(nav(app).getByRole('link')).toHaveText(['Settings']);
    await expect(tabs(app)).toHaveText(['Profile', 'Notifications', 'Billing']);
  });

  test('turns extensions on and off, and puts the named ones first', async ({ page }) => {
    await openApp(page, POST, TITLE);

    let app = await choose(page, 'On and off');
    await expect(page.getByLabel('app-config.yaml')).toContainText(
      '- sub-page:settings/notifications: false',
    );
    await expect(nav(app).getByRole('link')).toHaveText(['Labs', 'Settings']);
    await expect(tabs(app)).toHaveText(['Profile', 'Billing']);

    app = await choose(page, 'Order');
    await expect(nav(app).getByRole('link')).toHaveText(['Settings']);
    await expect(tabs(app)).toHaveText(['Billing', 'Notifications', 'Profile']);
  });

  test('configures an extension and attaches one to another input', async ({ page }) => {
    await openApp(page, POST, TITLE);

    let app = await choose(page, 'Config');
    await expect(nav(app).getByRole('link')).toHaveText(['Preferences']);
    await expect(tabs(app)).toHaveText(['Account', 'Notifications', 'Billing']);
    await expect(app.getByText('This tab is the sub-page at /account.')).toBeVisible();

    app = await choose(page, 'Attachment');
    await expect(tabs(app)).toHaveText(['Profile', 'Notifications']);
    await navigate(app, 'Labs');
    await expect(tabs(app)).toHaveText(['Billing', 'Experiments']);
  });

  test('does not start with a config that the schema of an extension rejects', async ({ page }) => {
    await openApp(page, POST, TITLE);

    const app = await choose(page, 'A mistake');
    await expect(app.getByRole('heading', { name: 'App startup failed' })).toBeVisible();
    await expect(app).toContainText(
      "Invalid configuration for extension 'sub-page:settings/profile'",
    );
    await expect(app).toContainText("Expected a string, but received number at 'title'");
    await expect(nav(app)).toHaveCount(0);
  });
});

test.describe('route bindings', () => {
  const POST = 'route-bindings';
  const TITLE = 'Route bindings app';
  const links = (app: Locator) =>
    app.getByRole('list', { name: 'Links of the orders plugin' }).getByRole('link');

  async function choose(page: Page, label: string): Promise<Locator> {
    await page.getByRole('button', { name: label, exact: true }).click();
    await expect(page.getByRole('button', { name: label, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    return page.locator(`[data-backstage-app="${TITLE}"]`);
  }

  test('uses the default target of an external route without bindings', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await expect(page.getByLabel('app-config.yaml')).toHaveText(
      'app:\n  routes:\n    bindings: {}',
    );
    await expect(links(app)).toHaveText(['Read the handbook']);

    await links(app).click();
    await expect(app.getByRole('status')).toHaveText(
      'The handbook explains how orders are shipped. This page is at /handbook.',
    );
  });

  test('binds the same external route to pages of different plugins', async ({ page }) => {
    await openApp(page, POST, TITLE);

    let app = await choose(page, 'Support');
    await expect(page.getByLabel('app-config.yaml')).toContainText('orders.help: support.root');
    await expect(links(app)).toHaveText(['Ask for help', 'Read the handbook']);
    await links(app).first().click();
    await expect(app.getByRole('status')).toContainText('This page is at /support.');

    app = await choose(page, 'Help desk');
    await links(app).first().click();
    await expect(app.getByRole('status')).toHaveText(
      'The help desk is open from nine to five. This page is at /helpdesk.',
    );
  });

  test('follows a page that the config moves to another path', async ({ page }) => {
    await openApp(page, POST, TITLE);

    const app = await choose(page, 'Another path');
    await expect(page.getByLabel('app-config.yaml')).toContainText('path: /contact');
    await links(app).first().click();
    await expect(app.getByRole('status')).toHaveText(
      'The support team answers within a day. This page is at /contact.',
    );
  });

  test('takes the default target away with the value false', async ({ page }) => {
    await openApp(page, POST, TITLE);

    const app = await choose(page, 'No handbook');
    await expect(page.getByLabel('app-config.yaml')).toContainText('orders.handbook: false');
    await expect(links(app)).toHaveText(['Ask for help']);
  });

  test('does not start with a binding to a route that no plugin has', async ({ page }) => {
    await openApp(page, POST, TITLE);

    const app = await choose(page, 'A mistake');
    await expect(app.getByRole('heading', { name: 'App startup failed' })).toBeVisible();
    await expect(app).toContainText("'support.start' is not a valid route");
    await expect(nav(app)).toHaveCount(0);
  });
});

test.describe('conditional extensions', () => {
  const POST = 'conditional-extensions';
  const TITLE = 'Conditional extensions app';
  const CHARTS = /^reports-charts:/;
  const EXPORT = /^reports-export:/;

  /** Turns on flags on the page with the switches, and starts the app again. */
  async function startWith(app: Locator, ...flags: RegExp[]) {
    await navigate(app, 'Feature flags');
    for (const flag of flags) {
      await app.getByText(flag).click();
      await expect(app.getByRole('switch', { name: flag })).toBeChecked();
    }
    await app.getByRole('button', { name: 'Start the app again' }).click();
    await expect(app.getByRole('heading', { level: 1, name: 'Reports' })).toBeVisible();
  }

  test('starts without the extensions of the flags', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await expect(nav(app).getByRole('link')).toHaveText(['Reports', 'Feature flags']);
    await expect(
      app.getByRole('list', { name: 'Reports as a table' }).getByRole('listitem'),
    ).toHaveText(['Q1: 120 orders', 'Q2: 180 orders', 'Q3: 90 orders']);
    await expect(app.getByRole('button', { name: 'Export the charts' })).toHaveCount(0);
  });

  test('replaces a page with a flag, after the app started again', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await navigate(app, 'Feature flags');
    await app.getByText(CHARTS).click();
    await expect(app.getByRole('switch', { name: CHARTS })).toBeChecked();
    // The app that is running does not change.
    await navigate(app, 'Reports');
    await expect(app.getByRole('list', { name: 'Reports as a table' })).toBeVisible();

    await startWith(app);
    await expect(app.getByRole('list', { name: 'Reports as charts' }).getByRole('img')).toHaveCount(
      3,
    );
    await expect(app.getByRole('list', { name: 'Reports as a table' })).toHaveCount(0);
    await expect(nav(app).getByRole('link')).toHaveText(['Reports', 'Feature flags']);
    await expect(app.getByRole('button', { name: 'Export the charts' })).toHaveCount(0);
  });

  test('adds a page with one flag and an action with both', async ({ page }) => {
    let app = await openApp(page, POST, TITLE);

    await startWith(app, EXPORT);
    await expect(nav(app).getByRole('link')).toHaveText(['Reports', 'Export', 'Feature flags']);
    await expect(app.getByRole('list', { name: 'Reports as a table' })).toBeVisible();
    await expect(app.getByRole('button', { name: 'Export the charts' })).toHaveCount(0);

    await startWith(app, CHARTS);
    await expect(app.getByRole('button', { name: 'Export the charts' })).toBeVisible();
    await navigate(app, 'Export');
    await expect(app.getByRole('status')).toHaveText(
      'The export writes the reports of the year to a file.',
    );

    // The flags are in the local storage of the browser.
    app = await openApp(page, POST, TITLE);
    await expect(nav(app).getByRole('link')).toHaveText(['Reports', 'Export', 'Feature flags']);
    await expect(app.getByRole('list', { name: 'Reports as charts' })).toBeVisible();
  });
});

test.describe('permissions', () => {
  const POST = 'permissions';
  const TITLE = 'Permissions app';

  async function viewAs(page: Page, role: string): Promise<Locator> {
    await openApp(page, POST, TITLE);
    await page.getByRole('button', { name: role, exact: true }).click();
    await expect(page.getByRole('button', { name: role, exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    const app = page.locator(`[data-backstage-app="${TITLE}"]`);
    await expect(app.getByRole('list', { name: 'Invoices' })).toBeVisible();
    return app;
  }

  test('disables and hides what a viewer without permissions may not do', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await expect(nav(app).getByRole('link')).toHaveText(['Invoices']);
    await expect(app.getByRole('list', { name: 'Invoices' }).getByRole('listitem')).toHaveCount(3);
    await expect(app.getByText('Only admins delete invoices.')).toBeVisible();
    await expect(app.getByRole('button', { name: 'Send reminders' })).toBeDisabled();
    await expect(app.getByRole('button', { name: 'Delete paid invoices' })).toHaveCount(0);
  });

  test('enables a button with the permission of the hook', async ({ page }) => {
    const app = await viewAs(page, 'Accountant');

    await expect(app.getByRole('button', { name: 'Send reminders' })).toBeEnabled();
    await expect(app.getByText('Only admins delete invoices.')).toBeVisible();
    await expect(nav(app).getByRole('link')).toHaveText(['Invoices']);
  });

  test('adds a page with the permission of its condition', async ({ page }) => {
    const app = await viewAs(page, 'Auditor');

    await expect(nav(app).getByRole('link')).toHaveText(['Invoices', 'Audit log']);
    await expect(app.getByRole('button', { name: 'Send reminders' })).toBeDisabled();
    await navigate(app, 'Audit log');
    await expect(app.getByRole('status')).toHaveText(
      'Invoice 2041 was paid on the first of December.',
    );
  });

  test('shows everything with all permissions', async ({ page }) => {
    const app = await viewAs(page, 'Admin');

    await expect(nav(app).getByRole('link')).toHaveText(['Invoices', 'Audit log']);
    await expect(app.getByRole('button', { name: 'Send reminders' })).toBeEnabled();
    await expect(app.getByRole('button', { name: 'Delete paid invoices' })).toBeVisible();
    await expect(app.getByText('Only admins delete invoices.')).toHaveCount(0);
  });
});

test.describe('routes and sub-routes', () => {
  const POST = 'routes-and-sub-routes';
  const TITLE = 'Routes app';
  const where = (app: Locator) => app.getByRole('status');

  test('renders two paths with one page', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await expect(where(app)).toHaveText('The app is at /projects.');
    await expect(app.getByRole('list', { name: 'Projects' }).getByRole('link')).toHaveText([
      'Apollo',
      'Gemini',
    ]);

    await app.getByRole('link', { name: 'Gemini' }).click();
    await expect(where(app)).toHaveText('The app is at /projects/gemini.');
    await expect(app.getByText('Project Gemini')).toBeVisible();
    await expect(app.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible();

    // Navigation from code.
    await app.getByRole('button', { name: 'Back to all projects' }).click();
    await expect(where(app)).toHaveText('The app is at /projects.');
    await expect(app.getByRole('list', { name: 'Projects' })).toBeVisible();
  });

  test('links from a page into a sub-route of a sub-page', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await app.getByRole('link', { name: 'Apollo' }).click();
    await app.getByRole('link', { name: 'The lead of the project' }).click();
    await expect(where(app)).toHaveText('The app is at /team/members/ada.');
    await expect(app.getByText('Ada is a Lead.')).toBeVisible();
    await expect(app.getByRole('tab', { name: 'Members' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await app.getByRole('link', { name: 'Linus' }).click();
    await expect(where(app)).toHaveText('The app is at /team/members/linus.');
    await expect(app.getByText('Linus is a Developer.')).toBeVisible();
  });

  test('opens the first sub-page for the path of the page, and links between tabs', async ({
    page,
  }) => {
    const app = await openApp(page, POST, TITLE);

    await navigate(app, 'Team');
    await expect(where(app)).toHaveText('The app is at /team/members.');
    await expect(app.getByText('Choose a member.')).toBeVisible();

    await app.getByRole('link', { name: 'All roles' }).click();
    await expect(where(app)).toHaveText('The app is at /team/roles.');
    await expect(app.getByRole('tab', { name: 'Roles' })).toHaveAttribute('aria-selected', 'true');
    await expect(app.getByText('Lead, Developer')).toBeVisible();
  });
});

test.describe('routes in a tab of the catalog', () => {
  const POST = 'entity-content-routes';
  const TITLE = 'Entity routes app';
  const SHOP_FRONTEND = '/catalog/default/component/shop-frontend';
  const SHOP_API = '/catalog/default/component/shop-api';
  const where = (app: Locator) => app.getByRole('status');
  const tabs = (app: Locator) => app.getByRole('navigation', { name: 'Content navigation' });

  test('links from a card on the overview into a sub-route of the tab', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await expect(where(app)).toHaveText(`The app is at ${SHOP_FRONTEND}.`);
    await app.getByRole('link', { name: 'Release v128' }).click();
    await expect(where(app)).toHaveText(`The app is at ${SHOP_FRONTEND}/releases/v128.`);
    await expect(app.getByText('v128 of Shop frontend: A faster cart.')).toBeVisible();

    await app.getByRole('link', { name: 'v127', exact: true }).click();
    await expect(where(app)).toHaveText(`The app is at ${SHOP_FRONTEND}/releases/v127.`);
    await expect(app.getByText('v127 of Shop frontend: New product pages.')).toBeVisible();

    await app.getByRole('link', { name: 'All releases' }).click();
    await expect(where(app)).toHaveText(`The app is at ${SHOP_FRONTEND}/releases.`);
    await expect(app.getByText('Choose a release.')).toBeVisible();
  });

  test('opens the tab from the tabs of the entity page', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await tabs(app).getByRole('link', { name: 'Releases' }).click();
    await expect(where(app)).toHaveText(`The app is at ${SHOP_FRONTEND}/releases.`);
    await expect(app.getByRole('list', { name: 'Releases' }).getByRole('link')).toHaveText([
      'v128',
      'v127',
    ]);
  });

  test('links to the same tab of another entity', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await app.getByRole('link', { name: 'Release v128' }).click();
    await app.getByRole('link', { name: 'It needs v42 of shop-api' }).click();
    await expect(where(app)).toHaveText(`The app is at ${SHOP_API}/releases/v42.`);
    await expect(
      app.getByText('v42 of Shop API: Carts keep their items for a week.'),
    ).toBeVisible();
    await expect(entityTitle(app)).toHaveText('Shop API');
  });

  test('links into the tabs from a page outside the catalog', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await navigate(app, 'Latest releases');
    await expect(where(app)).toHaveText('The app is at /latest-releases.');
    await expect(app.getByRole('list', { name: 'Latest releases' }).getByRole('link')).toHaveText([
      'Shop frontend v128',
      'Shop API v42',
    ]);

    await app.getByRole('link', { name: 'Shop API v42' }).click();
    await expect(where(app)).toHaveText(`The app is at ${SHOP_API}/releases/v42.`);
    await expect(
      app.getByText('v42 of Shop API: Carts keep their items for a week.'),
    ).toBeVisible();
  });
});

test.describe('translated titles', () => {
  const POST = 'translated-titles';
  const TITLE = 'Titles app';
  const pageTabs = (app: Locator) => app.getByRole('tablist').getByRole('tab');
  const entityTabs = (app: Locator) =>
    app.getByRole('navigation', { name: 'Content navigation' }).getByRole('listitem');

  test('translates the titles of a page and its sub-pages with the language', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await expect(nav(app).getByRole('link')).toHaveText(['Catalog', 'Notes']);
    await expect(app.getByRole('heading', { level: 1 })).toHaveText('Notes');
    await expect(pageTabs(app)).toHaveText(['My notes', 'Shared notes']);
    await expect(app.getByText('You have 3 notes.')).toBeVisible();

    await app.getByRole('radio', { name: 'Deutsch' }).click();
    // The catalog plugin has no German messages in this app.
    await expect(nav(app).getByRole('link')).toHaveText(['Catalog', 'Notizen']);
    await expect(app.getByRole('heading', { level: 1 })).toHaveText('Notizen');
    await expect(pageTabs(app)).toHaveText(['Meine Notizen', 'Geteilte Notizen']);
    await expect(app.getByText('Du hast 3 Notizen.')).toBeVisible();

    await pageTabs(app).filter({ hasText: 'Geteilte Notizen' }).click();
    await expect(app.getByText('Niemand hat eine Notiz mit dir geteilt.')).toBeVisible();

    await app.getByRole('radio', { name: 'English' }).click();
    await expect(pageTabs(app)).toHaveText(['My notes', 'Shared notes']);
    await expect(app.getByText('Nobody shared a note with you.')).toBeVisible();
  });

  test('translates the title of an entity content', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await navigate(app, 'Catalog');
    await app.getByRole('link', { name: 'Shop frontend' }).click();
    await expect(entityTabs(app)).toHaveText(['Overview', 'Notes']);

    await entityTabs(app).getByRole('link', { name: 'Notes' }).click();
    await expect(app.getByText('No notes about this entity.')).toBeVisible();

    await app.getByRole('radio', { name: 'Deutsch' }).click();
    await expect(entityTabs(app)).toHaveText(['Overview', 'Notizen']);
    await expect(app.getByText('Keine Notizen zu dieser Entität.')).toBeVisible();
    await expect(nav(app).getByRole('link')).toHaveText(['Catalog', 'Notizen']);
  });
});
