import { expect, test, type Locator, type Page } from '@playwright/test';

// The guides for plugin developers. Their apps have a plugin of the post beside the real
// plugins of Backstage.

test.describe('developing plugins', () => {
  const title = 'Plugin parts app';

  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/developing-plugins/');
    return started(page);
  }

  /** A switch of the panel starts the app again, on the page of the Shop API. */
  async function started(page: Page): Promise<Locator> {
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(app.getByRole('heading', { name: 'Shop API' })).toBeVisible();
    return app;
  }

  const navigation = (app: Locator) => app.getByRole('navigation', { name: 'App navigation' });
  const tabs = (app: Locator) => app.getByRole('navigation', { name: 'Content navigation' });
  const part = (page: Page, id: string) =>
    page.getByRole('checkbox', { name: new RegExp(`^${id} `) });
  const config = (page: Page) => page.getByLabel('app-config.yaml');
  const card = (app: Locator) =>
    app
      .locator('article')
      .filter({ has: app.page().getByRole('heading', { name: 'Latest release' }) });
  const banner = (app: Locator) => app.getByRole('status');
  const releases = (app: Locator, name: string) =>
    app.getByRole('list', { name }).getByRole('listitem');

  test('the plugin adds a page, a card, a tab and a banner to the app', async ({ page }) => {
    const app = await open(page);

    await expect(config(page)).toHaveText('# No entries: all extensions of the plugin are on.');
    await expect(navigation(app).getByRole('link')).toHaveText(['Catalog', 'Releases']);
    await expect(banner(app)).toContainText('Release freeze until Monday');
    await expect(banner(app)).toContainText('Added by app-root-element:releases/freeze');
    await expect(card(app)).toContainText('v42, yesterday: Faster search');
    await expect(card(app)).toContainText('Added by entity-card:releases/latest');

    await tabs(app).getByRole('link', { name: 'Releases' }).click();
    await expect(releases(app, 'Releases of Shop API')).toHaveText([
      'shop-api v42, yesterday: Faster search',
      'shop-api v41, last week: Orders endpoint',
    ]);
    await expect(app.getByText('Added by entity-content:releases/history')).toBeVisible();

    // The link of the card is the route of the page of the plugin.
    await tabs(app).getByRole('link', { name: 'Overview' }).click();
    await card(app).getByRole('link', { name: 'All releases' }).click();
    await expect(app.getByRole('heading', { level: 1 })).toHaveText('Releases');
    await expect(releases(app, 'All releases')).toHaveCount(5);
    await expect(app.getByText('Added by page:releases')).toBeVisible();
    // The banner is not a part of a page.
    await expect(banner(app)).toContainText('Release freeze until Monday');
  });

  test('the API of the plugin has no switch', async ({ page }) => {
    await open(page);

    await expect(page.getByRole('checkbox')).toHaveCount(5);
    await expect(part(page, 'api:releases')).toBeChecked();
    await expect(part(page, 'api:releases')).toBeDisabled();
  });

  test('without the card the page of the component has the other parts', async ({ page }) => {
    await open(page);
    await part(page, 'entity-card:releases/latest').uncheck();
    const app = await started(page);

    await expect(config(page)).toHaveText(
      'app:\n  extensions:\n    - entity-card:releases/latest: false',
    );
    await expect(app.getByRole('heading', { name: 'About' })).toBeVisible();
    await expect(card(app)).toHaveCount(0);
    await expect(tabs(app).getByRole('link', { name: 'Releases' })).toBeVisible();
    await expect(banner(app)).toBeVisible();

    // The switch turns it on again.
    await part(page, 'entity-card:releases/latest').check();
    await expect(card(await started(page))).toBeVisible();
    await expect(config(page)).toHaveText('# No entries: all extensions of the plugin are on.');
  });

  test('without the page there is no item in the navigation and no link in the card', async ({
    page,
  }) => {
    await open(page);
    await part(page, 'page:releases').uncheck();
    const app = await started(page);

    await expect(navigation(app).getByRole('link')).toHaveText(['Catalog']);
    await expect(card(app)).toContainText('v42, yesterday: Faster search');
    await expect(card(app).getByRole('link', { name: 'All releases' })).toHaveCount(0);
  });

  test('without the tab and the banner only the card is left', async ({ page }) => {
    await open(page);
    await part(page, 'entity-content:releases/history').uncheck();
    await started(page);
    await part(page, 'app-root-element:releases/freeze').uncheck();
    const app = await started(page);

    await expect(config(page)).toHaveText(
      'app:\n  extensions:\n    - entity-content:releases/history: false\n    - app-root-element:releases/freeze: false',
    );
    await expect(card(app)).toBeVisible();
    await expect(banner(app)).toHaveCount(0);
    await expect(tabs(app).getByRole('link', { name: 'Releases' })).toHaveCount(0);
    await expect(navigation(app).getByRole('link', { name: 'Releases' })).toBeVisible();
  });

  test('the post links to every guide', async ({ page }) => {
    await page.goto('/blog/developing-plugins/');
    const path = page.locator('main ol').filter({ hasText: 'Your first plugin' });

    await expect(path.getByRole('link')).toHaveText([
      'Your first plugin',
      'Testing a plugin',
      'User identity in a plugin',
      'Config in a plugin',
      'Errors and messages in a plugin',
      'Six ways to change a plugin that is not yours',
      'Making a plugin extensible',
      'Packaging and publishing a plugin',
      'Migrating a plugin from the old frontend system',
    ]);
    for (const link of await path.getByRole('link').all()) {
      const response = await page.request.get(
        new URL((await link.getAttribute('href'))!, page.url()).href,
      );
      expect(response.status(), await link.innerText()).toBe(200);
    }
  });
});

test.describe('user identity', () => {
  const title = 'My work app';

  /** The app has no navigation before somebody signs in. */
  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/user-identity/');
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(app.getByRole('heading', { name: 'Sign in with Example ID' })).toBeVisible();
    return app;
  }

  async function signIn(app: Locator, name: string) {
    await app
      .getByRole('group', { name: 'Accounts' })
      .getByRole('button', { name: new RegExp(`^${name},`) })
      .click();
    await expect(app.getByRole('heading', { name: `Hello, ${name}` })).toBeVisible();
  }

  const nav = (app: Locator) => app.getByRole('navigation', { name: 'App navigation' });
  const owned = (app: Locator) =>
    app.getByRole('list', { name: 'Your components' }).getByRole('listitem');
  const ask = (app: Locator) => app.getByRole('button', { name: 'Ask the backend who I am' });
  const backend = (page: Page) => page.locator('#backend');
  const requests = (page: Page) =>
    page.getByRole('list', { name: 'Requests at the backend' }).getByRole('listitem');
  const card = (app: Locator) =>
    app.locator('article').filter({ has: app.page().getByRole('heading', { name: 'Yours?' }) });

  test('the page of the plugin knows the user and what the user owns', async ({ page }) => {
    const app = await open(page);
    await signIn(app, 'Grace');

    await expect(nav(app).getByRole('link')).toHaveText(['Catalog', 'My work']);
    await expect(
      app.getByText(
        'You are user:default/grace, and you own what one of these owns: ' +
          'user:default/grace, group:default/team-backend.',
      ),
    ).toBeVisible();
    await expect(owned(app)).toHaveText(['Shop API', 'Invoice worker']);
  });

  test('another user owns other components', async ({ page }) => {
    const app = await open(page);
    await signIn(app, 'Ada');

    await expect(
      app.getByText(/^You are user:default\/ada, .* group:default\/team-web\.$/),
    ).toBeVisible();
    await expect(owned(app)).toHaveText(['Shop frontend']);
  });

  test('the fetch API sends the token, and the backend reads the user from it', async ({
    page,
  }) => {
    const app = await open(page);
    await expect(backend(page).getByRole('status')).toHaveText('No request arrived.');
    await signIn(app, 'Grace');
    await ask(app).click();

    await expect(app.getByRole('status')).toHaveText(
      'The backend answered with 200: {"userEntityRef":"user:default/grace",' +
        '"ownershipEntityRefs":["user:default/grace","group:default/team-backend"]}',
    );
    await expect(requests(page)).toHaveCount(1);
    await expect(requests(page)).toContainText('GET /api/my-work/me got the status 200');
    await expect(requests(page)).toContainText(/Authorization: Bearer ey\S+…\S+/);
    await expect(requests(page)).toContainText('The token is of user:default/grace');
  });

  test('without the middleware the request has no token, and the backend refuses it', async ({
    page,
  }) => {
    const app = await open(page);
    await signIn(app, 'Grace');

    // A change of the fetch API starts the app again, with the sign-in page.
    await page
      .getByRole('checkbox', { name: 'The fetch API adds the token of the user' })
      .uncheck();
    await expect(app.getByRole('heading', { name: 'Sign in with Example ID' })).toBeVisible();
    await signIn(app, 'Ada');
    await ask(app).click();

    await expect(app.getByRole('status')).toHaveText(
      'The backend answered with 401: {"error":{"name":"AuthenticationError"}}',
    );
    await expect(requests(page)).toHaveText([
      /GET \/api\/my-work\/me got the status 401.*It had no Authorization header/,
    ]);
  });

  test('a card of the plugin knows whether the user owns the entity', async ({ page }) => {
    const app = await open(page);
    await signIn(app, 'Grace');

    await owned(app).getByRole('link', { name: 'Shop API' }).click();
    await expect(card(app)).toContainText('You or your team own this.');

    // The owner of the frontend is another team. Its page has a link to it from the API.
    await nav(app).getByRole('link', { name: 'Catalog' }).click();
    await app.getByRole('menuitem', { name: /^All/ }).click();
    await app.getByRole('link', { name: 'Shop frontend' }).first().click();
    await expect(card(app)).toContainText('Another team owns this.');
  });
});

test.describe('changing a plugin', () => {
  const title = 'App with a changed plugin';

  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/changing-a-plugin/');
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(navigation(app)).toBeVisible();
    return app;
  }

  const navigation = (app: Locator) => app.getByRole('navigation', { name: 'App navigation' });
  const way = (page: Page, name: string) =>
    page.getByRole('checkbox', { name: new RegExp(`^${name}:`) });
  const services = (app: Locator) =>
    app.getByRole('list', { name: 'Services' }).getByRole('listitem');
  const headline = (app: Locator) => app.getByRole('heading', { level: 2 });
  const notice = (app: Locator) => app.getByText('Maintenance on Saturday from 8 to 10.');

  /** The plugin as its authors made it. Every test changes one of these. */
  async function expectOriginal(
    app: Locator,
    changed: 'title' | 'headline' | 'services' | 'notice' | 'none',
  ) {
    if (changed !== 'title') {
      await expect(navigation(app).getByRole('link')).toHaveText(['Status']);
    }
    if (changed !== 'headline') {
      await expect(headline(app)).toHaveText('Status of the services');
    }
    if (changed !== 'services') {
      await expect(services(app)).toHaveText(['apiup', 'websiteslow', 'workerdown']);
      await expect(app.getByRole('status')).toHaveText('Services with problems: 2');
    }
    if (changed !== 'notice') {
      await expect(notice(app)).toHaveCount(0);
    }
  }

  test('the plugin is as its authors made it without a change', async ({ page }) => {
    const app = await open(page);

    await expectOriginal(app, 'none');
    await expect(page.getByLabel('app-config.yaml')).toHaveCount(0);
  });

  test('the config sets the title and the path of the page', async ({ page }) => {
    const app = await open(page);
    await way(page, 'Config').check();

    await expect(navigation(app).getByRole('link')).toHaveText(['Health']);
    await expect(navigation(app).getByRole('link')).toHaveAttribute('href', '/health');
    await expect(page.getByLabel('app-config.yaml')).toContainText('title: Health');
    await expectOriginal(app, 'title');
  });

  test('a translation replaces one text', async ({ page }) => {
    const app = await open(page);
    await way(page, 'Translation').check();

    await expect(headline(app)).toHaveText('How the shop is doing');
    // The other text of the plugin stays.
    await expectOriginal(app, 'headline');
  });

  test('a swappable component shows the states in another way', async ({ page }) => {
    const app = await open(page);
    await way(page, 'Component').check();

    await expect(services(app)).toHaveText(['apiworks', 'websiteis slow', 'workeris broken']);
    await expect(navigation(app).getByRole('link')).toHaveText(['Status']);
    await expect(headline(app)).toHaveText('Status of the services');
  });

  test('another API gives the page other services', async ({ page }) => {
    const app = await open(page);
    await way(page, 'API').check();

    await expect(services(app)).toHaveText([
      'shop-apiup',
      'shop-frontendup',
      'invoice-workerslow',
      'orders-dbup',
    ]);
    await expect(app.getByRole('status')).toHaveText('Services with problems: 1');
    await expectOriginal(app, 'services');
  });

  test('an override of the page adds a notice and keeps the page', async ({ page }) => {
    const app = await open(page);
    await way(page, 'Extension').check();

    await expect(notice(app)).toBeVisible();
    await expect(navigation(app).getByRole('link')).toHaveAttribute('href', '/status');
    await expectOriginal(app, 'notice');
  });

  test('an override of the plugin changes its title', async ({ page }) => {
    const app = await open(page);
    await way(page, 'Plugin').check();

    await expect(navigation(app).getByRole('link')).toHaveText(['Shop health']);
    await expectOriginal(app, 'title');
  });

  test('all ways work together, and the config has the last word', async ({ page }) => {
    const app = await open(page);
    for (const name of ['Plugin', 'Extension', 'API', 'Component', 'Translation']) {
      await way(page, name).check();
    }
    await expect(navigation(app).getByRole('link')).toHaveText(['Shop health']);

    await way(page, 'Config').check();
    // The title of the config wins over the title of the plugin override.
    await expect(navigation(app).getByRole('link')).toHaveText(['Health']);
    await expect(notice(app)).toBeVisible();
    await expect(headline(app)).toHaveText('How the shop is doing');
    await expect(services(app)).toHaveText([
      'shop-apiworks',
      'shop-frontendworks',
      'invoice-workeris slow',
      'orders-dbworks',
    ]);

    // Without a way, the plugin is the original again.
    for (const name of ['Plugin', 'Extension', 'API', 'Component', 'Translation', 'Config']) {
      await way(page, name).uncheck();
    }
    await expectOriginal(app, 'none');
  });
});

test.describe('your first plugin', () => {
  const title = 'App with the first plugin';

  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/your-first-plugin/');
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(navigation(app)).toBeVisible();
    return app;
  }

  /** A step starts the app again, with the plugin as it is after that step. */
  async function step(page: Page, name: string): Promise<Locator> {
    await page
      .getByRole('group', { name: 'The step of the plugin' })
      .getByRole('button', { name })
      .click();
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(navigation(app)).toBeVisible();
    return app;
  }

  const navigation = (app: Locator) => app.getByRole('navigation', { name: 'App navigation' });
  const shifts = (app: Locator) => app.getByRole('list', { name: 'Shifts' }).getByRole('listitem');
  const backend = (page: Page) => page.locator('#on-call-backend');
  const requests = (page: Page) =>
    page.getByRole('list', { name: 'Requests at the backend' }).getByRole('listitem');
  const down = (page: Page) =>
    page.getByRole('checkbox', { name: 'The backend of the plugin is down' });
  const card = (app: Locator) =>
    app.locator('article').filter({ has: app.page().getByRole('heading', { name: 'On call' }) });

  const bothShifts = [
    'Team Web: Ada Lovelace until Friday',
    'Team Backend: Grace Hopper until Monday',
  ];

  test('step 1 has a page and an item in the navigation, without a backend', async ({ page }) => {
    const app = await open(page);

    await expect(navigation(app).getByRole('link')).toHaveText(['Catalog', 'On call']);
    await expect(app.getByRole('heading', { level: 1 })).toHaveText('On call');
    await expect(shifts(app)).toHaveText(bothShifts);
    // The teams are text, not links.
    await expect(shifts(app).getByRole('link')).toHaveCount(0);
    await expect(backend(page).getByRole('status')).toHaveText('No request arrived.');
  });

  test('step 2 gets the shifts from the backend, and links to the teams', async ({ page }) => {
    await open(page);
    const app = await step(page, '2. An API');

    await expect(shifts(app)).toHaveText(bothShifts);
    await expect(requests(page).first()).toHaveText('GET /api/on-call/shifts got the status 200');

    await shifts(app).getByRole('link', { name: 'Team Web' }).click();
    // That is the page of the group in the catalog.
    await expect(app.getByRole('heading', { name: 'Team Web' })).toBeVisible();
    await expect(shifts(app)).toHaveCount(0);
  });

  test('a backend that is down gives a message on the page, and the app works', async ({
    page,
  }) => {
    await open(page);
    await step(page, '2. An API');
    await down(page).check();
    const app = page.locator(`[data-backstage-app="${title}"]`);

    await expect(app.getByRole('alert')).toHaveText(
      'The shifts are not available: The backend answered with the status 503',
    );
    await expect(shifts(app)).toHaveCount(0);
    await expect(requests(page).first()).toHaveText('GET /api/on-call/shifts got the status 503');

    await navigation(app).getByRole('link', { name: 'Catalog' }).click();
    await expect(app.getByRole('link', { name: 'Shop API' })).toBeVisible();

    // Step 1 does not need the backend.
    const first = await step(page, '1. A page');
    await expect(shifts(first)).toHaveText(bothShifts);
    await expect(backend(page).getByRole('status')).toHaveText('No request arrived.');
  });

  test('step 3 adds a card to the page of a component', async ({ page }) => {
    await open(page);
    const app = await step(page, '3. A card');

    await expect(app.getByRole('heading', { name: 'Shop API' })).toBeVisible();
    await expect(card(app)).toContainText('Grace Hopper is on call until Monday.');
    await expect(requests(page).first()).toHaveText('GET /api/on-call/shifts got the status 200');

    // The component of another team has the shift of that team.
    await navigation(app).getByRole('link', { name: 'Catalog' }).click();
    await app.getByRole('link', { name: 'Shop frontend' }).click();
    await expect(card(app)).toContainText('Ada Lovelace is on call until Friday.');

    // The link of the card is the route of the page of the plugin.
    const link = card(app).getByRole('link', { name: 'All shifts' });
    await expect(link).toHaveAttribute('href', '/on-call');
    await link.click();
    await expect(shifts(app)).toHaveText(bothShifts);
  });

  test('the card is only on the pages of components', async ({ page }) => {
    await open(page);
    const app = await step(page, '3. A card');
    await expect(card(app)).toBeVisible();

    await card(app).getByRole('link', { name: 'All shifts' }).click();
    await shifts(app).getByRole('link', { name: 'Team Backend' }).click();
    await expect(app.getByRole('heading', { name: 'Team Backend' })).toBeVisible();
    await expect(app.getByText('Overview', { exact: true })).toBeVisible();
    await expect(card(app)).toHaveCount(0);
  });

  test('the card says so when the backend is down', async ({ page }) => {
    await open(page);
    await step(page, '3. A card');
    await down(page).check();
    const app = page.locator(`[data-backstage-app="${title}"]`);

    await expect(card(app).getByRole('link', { name: 'All shifts' })).toBeVisible();
    await expect(card(app)).toContainText('The shifts are not available.');
  });
});

test.describe('testing a plugin', () => {
  const title = 'App for the cases of the test';

  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/testing-a-plugin/');
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(app.getByRole('navigation', { name: 'App navigation' })).toBeVisible();
    return app;
  }

  const cases = (page: Page) => page.getByRole('group', { name: 'The case of the test' });
  const check = (page: Page) => page.locator('#test-check');
  const card = (app: Locator) =>
    app.locator('article').filter({ has: app.page().getByRole('heading', { name: 'On call' }) });

  // The cases of `src/backstage/testing/cases.ts`, which the unit test of the card runs.
  const expected = [
    ['The owner has a shift', 'Grace Hopper is on call until Monday.'],
    ['Nobody is on call for the owner', 'Nobody is on call for the owner of this component.'],
    ['The API fails', 'The shifts are not available.'],
  ];

  test('the app has a button for each case of the unit test', async ({ page }) => {
    await open(page);

    await expect(cases(page).getByRole('button')).toHaveText(expected.map(([name]) => name));
    await expect(cases(page).getByRole('button', { pressed: true })).toHaveText(expected[0][0]);
  });

  for (const [name, text] of expected) {
    test(`the case "${name}" renders the text that the test expects`, async ({ page }) => {
      await open(page);
      await cases(page).getByRole('button', { name }).click();
      const app = page.locator(`[data-backstage-app="${title}"]`);

      await expect(page.getByText(`The test expects the text "${text}"`)).toBeVisible();
      await expect(app.getByRole('heading', { name: 'Shop API' })).toBeVisible();
      await expect(card(app)).toContainText(text);
      await expect(check(page)).toHaveText('Passed. The text is in the app.');
    });
  }

  test('a click on the selected case keeps the result of the check', async ({ page }) => {
    const app = await open(page);
    await expect(card(app)).toContainText(expected[0][1]);
    await expect(check(page)).toHaveText('Passed. The text is in the app.');

    // The app is complete now, nothing in it changes any more.
    await cases(page).getByRole('button', { name: expected[0][0] }).click();
    await expect(cases(page).getByRole('button', { pressed: true })).toHaveText(expected[0][0]);
    await expect(check(page)).toHaveText('Passed. The text is in the app.');
  });

  test('the check waits when the text is not in the app', async ({ page }) => {
    const app = await open(page);
    await expect(check(page)).toHaveText('Passed. The text is in the app.');

    // The page of the plugin has no card.
    await card(app).getByRole('link', { name: 'All shifts' }).click();
    await expect(app.getByRole('list', { name: 'Shifts' })).toBeVisible();
    await expect(check(page)).toHaveText('Waiting. The text is not in the app.');
  });
});

test.describe('migrating a plugin', () => {
  const title = 'App with a plugin in migration';

  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/migrating-a-plugin/');
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(navigation(app)).toBeVisible();
    return app;
  }

  /** A step starts the app again, with the plugin as it is at that step. */
  async function step(page: Page, name: string): Promise<Locator> {
    await page
      .getByRole('group', { name: 'The step of the migration' })
      .getByRole('button', { name })
      .click();
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(navigation(app)).toBeVisible();
    return app;
  }

  const navigation = (app: Locator) => app.getByRole('navigation', { name: 'App navigation' });
  const shifts = (app: Locator) => app.getByRole('list', { name: 'Shifts' }).getByRole('listitem');
  const extensions = (page: Page) =>
    page.getByRole('list', { name: 'Extensions of the plugin' }).getByRole('listitem');
  const oldHeader = (app: Locator) => app.getByText('Who to call when a service is down');

  const bothShifts = [
    'Team Web: Ada Lovelace until Friday',
    'Team Backend: Grace Hopper until Monday',
  ];
  const finalIds = ['api:on-call', 'entity-card:on-call', 'page:on-call'];

  test('the converted plugin has its old header, long IDs and no navigation item', async ({
    page,
  }) => {
    const app = await open(page);

    await expect(shifts(app)).toHaveText(bothShifts);
    await expect(oldHeader(app)).toBeVisible();
    await expect(navigation(app).getByRole('link')).toHaveText(['Catalog']);
    await expect(extensions(page)).toHaveText([
      'api:on-call/plugin.on-call.service',
      'entity-card:on-call/on-call',
      'page:on-call/on-call',
    ]);
  });

  test('with blueprints the plugin has the header of the app and short IDs', async ({ page }) => {
    await open(page);
    const app = await step(page, '2. Blueprints');

    await expect(shifts(app)).toHaveText(bothShifts);
    await expect(oldHeader(app)).toHaveCount(0);
    await expect(navigation(app).getByRole('link')).toHaveText(['Catalog', 'On call']);
    await expect(app.getByRole('heading', { level: 1 })).toHaveText('On call');
    await expect(extensions(page)).toHaveText(finalIds);
  });

  test('the migrated plugin has the same extensions as the one with blueprints', async ({
    page,
  }) => {
    await open(page);
    const app = await step(page, '3. Migrated');

    await expect(shifts(app)).toHaveText(bothShifts);
    await expect(navigation(app).getByRole('link')).toHaveText(['Catalog', 'On call']);
    await expect(extensions(page)).toHaveText(finalIds);
  });

  for (const name of ['1. Converted', '2. Blueprints', '3. Migrated']) {
    test(`the card works at the step "${name}", and links to the page`, async ({ page }) => {
      await open(page);
      await step(page, name);
      await page.getByRole('radio', { name: 'Start on a component, with the card' }).check();
      const app = page.locator(`[data-backstage-app="${title}"]`);

      await expect(app.getByRole('heading', { name: 'Shop API' })).toBeVisible();
      await expect(app.getByText('Grace Hopper is on call until Monday.')).toBeVisible();

      await app.getByRole('link', { name: 'All shifts' }).click();
      await expect(shifts(app)).toHaveText(bothShifts);
    });
  }
});

test.describe('config in a plugin', () => {
  const title = 'Status portal';

  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/plugin-config/');
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(services(app)).toHaveCount(3);
    return app;
  }

  /** Another `app-config.yaml` starts the app again. */
  async function choose(page: Page, name: string): Promise<Locator> {
    await page
      .getByRole('group', { name: 'The app-config.yaml of the app' })
      .getByRole('button', { name, exact: true })
      .click();
    return page.locator(`[data-backstage-app="${title}"]`);
  }

  const services = (app: Locator) =>
    app.getByRole('list', { name: 'Services' }).getByRole('listitem');
  /** The file of the app, as its author wrote it. */
  const file = (page: Page) => page.getByLabel('app-config.yaml', { exact: true });
  const schema = (page: Page) =>
    page.getByRole('checkbox', { name: 'The package of the plugin has a config schema' });
  const valid = (page: Page) => page.getByRole('status', { name: 'The check of the config' });
  const mistakes = (page: Page) => page.getByRole('alert', { name: 'The check of the config' });
  /** The part of the file that the browser gets. */
  const browser = (page: Page) => page.getByLabel('What the app in the browser gets');
  const notSetUp = 'The status plugin is not set up.';

  test('the plugin reads all its keys, and the browser does not get the token', async ({
    page,
  }) => {
    const app = await open(page);

    await expect(services(app)).toHaveText([
      'Shop API (shop-api): Operational',
      'Payments (payments): Degraded',
      'invoice-worker (invoice-worker): Operational',
    ]);
    await expect(app.getByText('The page asks every 30 seconds.')).toBeVisible();
    await expect(app.getByRole('link', { name: 'Open the status page' })).toHaveAttribute(
      'href',
      'https://status.example.com',
    );
    await expect(valid(page)).toHaveText('The config is valid.');
    await expect(file(page)).toContainText('apiToken: ${STATUS_API_TOKEN}');
    await expect(browser(page)).toContainText('url: https://status.example.com');
    await expect(browser(page)).toContainText('refreshSeconds: 30');
    await expect(browser(page)).not.toContainText('apiToken');
  });

  test('the code has defaults for the optional keys', async ({ page }) => {
    await open(page);
    const app = await choose(page, 'Only the required key');

    await expect(app.getByText('The page asks every 60 seconds.')).toBeVisible();
    await expect(app.getByText('The config lists no services.')).toBeVisible();
    await expect(valid(page)).toHaveText('The config is valid.');
    await expect(browser(page)).toHaveText(
      'status:\n  provider:\n    url: https://status.example.com',
    );
  });

  test('a wrong type is found by the check, and by the config API', async ({ page }) => {
    await open(page);
    const app = await choose(page, 'A wrong type');

    await expect(mistakes(page).getByRole('listitem')).toHaveText([
      'Config must be number { type=number } at /status/refreshSeconds',
    ]);
    await expect(
      app
        .getByText(
          "Unable to convert config value for key 'status.refreshSeconds' in 'app-config.yaml' to a number",
        )
        .first(),
    ).toBeVisible();
    await expect(services(app)).toHaveCount(0);
  });

  test('a missing key is found by the check, and by the config API', async ({ page }) => {
    await open(page);
    const app = await choose(page, 'A missing key');

    await expect(mistakes(page).getByRole('listitem')).toHaveText([
      "Config must have required property 'url' { missingProperty=url } at /status/provider",
    ]);
    await expect(
      app
        .getByText("Missing required config value at 'status.provider.url' in 'app-config.yaml'")
        .first(),
    ).toBeVisible();
  });

  test('an app without the key of the plugin is valid', async ({ page }) => {
    await open(page);
    const app = await choose(page, 'No key of the plugin');

    await expect(app.getByText(notSetUp)).toBeVisible();
    await expect(valid(page)).toHaveText('The config is valid.');
    await expect(browser(page)).toHaveText('Nothing of this file.');
    await expect(file(page)).toHaveCount(0);
  });

  test('the page has a config of its own under app.extensions', async ({ page }) => {
    await open(page);
    const app = await choose(page, 'Config of the page');

    await expect(services(app)).toHaveText([
      'Shop API: Operational',
      'Payments: Degraded',
      'invoice-worker: Operational',
    ]);
    await expect(app.getByText('Service status').first()).toBeVisible();
    await expect(browser(page)).toContainText(
      'app:\n  extensions:\n    - page:status:\n        config:\n          title: Service status\n          compact: true',
    );
    await expect(valid(page)).toHaveText('The config is valid.');
  });

  test('without a schema the browser gets no key of the plugin', async ({ page }) => {
    const app = await open(page);

    await schema(page).uncheck();
    await expect(app.getByText(notSetUp)).toBeVisible();
    await expect(valid(page)).toHaveText(
      'The config is valid: without a schema, there is nothing to check.',
    );
    await expect(browser(page)).toHaveText('Nothing of this file.');
    await expect(file(page)).toContainText('url: https://status.example.com');

    // The config of an extension needs no schema of the package.
    await choose(page, 'Config of the page');
    await expect(app.getByText(notSetUp)).toBeVisible();
    await expect(app.getByText('Service status').first()).toBeVisible();
    await expect(browser(page)).toHaveText(
      'app:\n  extensions:\n    - page:status:\n        config:\n          title: Service status\n          compact: true',
    );

    await schema(page).check();
    await expect(services(app)).toHaveCount(3);
  });
});

test.describe('errors and messages in a plugin', () => {
  const title = 'Deploy portal';

  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/plugin-errors/');
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(services(app)).toHaveCount(3);
    return app;
  }

  const services = (app: Locator) =>
    app.getByRole('list', { name: 'Services' }).getByRole('listitem');
  const down = (page: Page) =>
    page.getByRole('checkbox', { name: 'The backend of the plugin is down' });
  /** A toast of the app, by a part of its text. */
  const toast = (app: Locator, text: string) =>
    app.getByRole('alertdialog').filter({ hasText: text });
  /** The errors that the collector of the app got, in the panel below the app. */
  const collected = (page: Page) =>
    page
      .getByRole('list', { name: 'What the error collector of the app got' })
      .getByRole('listitem');
  const noError = (page: Page) =>
    page.getByRole('status', { name: 'What the error collector of the app got' });
  const inPage = (app: Locator) => app.getByText('The services are not available');
  const crash = "Cannot read properties of undefined (reading 'version')";

  test('a deployment that works gets a toast, and no error', async ({ page }) => {
    const app = await open(page);

    await app.getByRole('button', { name: 'Deploy Shop API' }).click();

    await expect(toast(app, 'Shop API is deployed')).toContainText('Version 43 is in production.');
    await expect(toast(app, 'Shop API is deployed')).toHaveAttribute('data-status', 'success');
    await expect(services(app).first()).toContainText('Version 43');
    await expect(noError(page)).toHaveText('No error so far.');
  });

  test('a deployment that fails gets a toast that stays, and a hidden error', async ({ page }) => {
    const app = await open(page);
    await down(page).check();

    await app.getByRole('button', { name: 'Deploy Shop frontend' }).click();

    const failed = toast(app, 'Shop frontend was not deployed');
    await expect(failed).toContainText('503 Service Unavailable');
    await expect(failed).toHaveAttribute('data-status', 'danger');
    await expect(collected(page)).toHaveText([
      '503 Service Unavailable (hidden: the plugin showed it)',
    ]);
    await expect(services(app).nth(1)).toContainText('Version 128');

    await failed.getByRole('button', { name: 'Close' }).click();
    await expect(failed).toHaveCount(0);
  });

  test('the app shows the error of a task in the background', async ({ page }) => {
    const app = await open(page);
    await down(page).check();

    await app.getByRole('button', { name: 'Sync with the catalog' }).click();

    await expect(toast(app, 'The sync failed: 503 Service Unavailable')).toHaveAttribute(
      'data-status',
      'danger',
    );
    await expect(collected(page)).toHaveText([
      'The sync failed: 503 Service Unavailable (the app showed it)',
    ]);
  });

  test('a sync that works gets a toast', async ({ page }) => {
    const app = await open(page);

    await app.getByRole('button', { name: 'Sync with the catalog' }).click();

    await expect(toast(app, 'The sync is done: 3 services')).toBeVisible();
    await expect(noError(page)).toBeVisible();
  });

  test('the app shows the error of a promise that nobody catches', async ({ page }) => {
    const app = await open(page);
    await down(page).check();

    await app.getByRole('button', { name: 'Sync without a catch' }).click();

    // The message is the one of the error, nothing says that it was the sync.
    await expect(toast(app, '503 Service Unavailable')).toBeVisible();
    await expect(collected(page)).toHaveText(['503 Service Unavailable (the app showed it)']);
  });

  test('a failed request for the content is an error in the page, with a way out', async ({
    page,
  }) => {
    const app = await open(page);
    await down(page).check();

    // The tab loads its content when it opens.
    await app.getByRole('tab', { name: 'History' }).click();
    await expect(app.getByText('Yesterday: Shop API, version 42.')).toBeVisible();
    await app.getByRole('tab', { name: 'Services' }).click();

    await expect(inPage(app)).toBeVisible();
    await expect(services(app)).toHaveCount(0);
    await expect(app.getByRole('alertdialog')).toHaveCount(0);
    await expect(collected(page)).toHaveText([
      '503 Service Unavailable (hidden: the plugin showed it)',
    ]);
    // The rest of the page is still there.
    await expect(app.getByRole('button', { name: 'Sync with the catalog' })).toBeVisible();

    await app.getByRole('button', { name: 'Try again' }).click();
    await expect(inPage(app)).toBeVisible();
    await expect(collected(page)).toHaveCount(2);

    await down(page).uncheck();
    await app.getByRole('button', { name: 'Try again' }).click();
    await expect(services(app)).toHaveCount(3);
    await expect(inPage(app)).toHaveCount(0);
  });

  test('the details of a service with a release work', async ({ page }) => {
    const app = await open(page);

    await app.getByRole('button', { name: 'Details of Shop API' }).click();

    await expect(app.getByRole('region', { name: 'Details' })).toHaveText(
      'Version 42 of Shop API was released by Grace.',
    );
  });

  test('a bug in a component takes one tab away, and not the app', async ({ page }) => {
    const app = await open(page);

    await app.getByRole('button', { name: 'Details of Invoice worker' }).click();

    await expect(app.getByText(crash).first()).toBeVisible();
    await expect(services(app)).toHaveCount(0);
    // The collector gets nothing: the error boundary does not post to the error API.
    await expect(noError(page)).toBeVisible();

    await app.getByRole('tab', { name: 'History' }).click();
    await expect(app.getByText('Yesterday: Shop API, version 42.')).toBeVisible();
    await expect(app.getByText(crash)).toHaveCount(0);
  });

  test('"Retry" of the error boundary renders the tab again', async ({ page }) => {
    const app = await open(page);
    await app.getByRole('button', { name: 'Details of Invoice worker' }).click();
    await expect(app.getByText(crash).first()).toBeVisible();

    await app.getByRole('button', { name: 'Retry' }).click();

    await expect(services(app)).toHaveCount(3);
    await expect(app.getByText(crash)).toHaveCount(0);
  });

  test('"Start again" has a backend that works, and an empty collector', async ({ page }) => {
    const app = await open(page);
    await down(page).check();
    await app.getByRole('button', { name: 'Sync with the catalog' }).click();
    await expect(collected(page)).toHaveCount(1);

    await page.getByRole('button', { name: 'Start again' }).click();

    await expect(down(page)).not.toBeChecked();
    await expect(noError(page)).toHaveText('No error so far.');
    await expect(services(app)).toHaveCount(3);
    await expect(app.getByRole('alertdialog')).toHaveCount(0);
  });
});

test.describe('making a plugin extensible', () => {
  const title = 'Services portal';

  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/extensible-plugin/');
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(table(app)).toBeVisible();
    return app;
  }

  const table = (app: Locator) => app.getByRole('table', { name: 'Services' });
  const headers = (app: Locator) => table(app).getByRole('columnheader');
  const summary = (app: Locator) => app.getByRole('note', { name: 'Summary' });
  const plugin = (page: Page, name: string) =>
    page.getByRole('checkbox', { name: new RegExp(`^${name} plugin`) });
  const config = (page: Page) => page.getByRole('checkbox', { name: /^Config of the app/ });
  /** The extensions that the panel below the app lists for an input of the page. */
  const attached = (page: Page, input: string) =>
    page.getByRole('list', { name: input, exact: true }).getByRole('listitem');

  test('a plugin without a page adds a column to the table', async ({ page }) => {
    const app = await open(page);

    await expect(headers(app)).toHaveText(['Service', 'Owner', 'On call']);
    await expect(table(app).getByRole('row').nth(2).getByRole('cell')).toHaveText([
      'Shop frontend',
      'Team Storefront',
      'Ada Lovelace',
    ]);
    await expect(summary(app)).toHaveText('3 services.');
    await expect(attached(page, 'columns')).toHaveText(['service-column:on-call (plugin on-call)']);
    await expect(attached(page, 'summary')).toHaveText([
      'Nothing is attached. The page shows its own summary.',
    ]);
  });

  test('the summary of a plugin replaces the one of the page', async ({ page }) => {
    const app = await open(page);

    await plugin(page, 'Costs').check();

    await expect(headers(app)).toHaveText(['Service', 'Owner', 'On call', 'Cost per month']);
    await expect(summary(app)).toHaveText('3 services cost 695 € per month.');
    await expect(attached(page, 'summary')).toHaveText(['service-summary:costs (plugin costs)']);
  });

  test('the columns are in the order of the plugins of the app', async ({ page }) => {
    const app = await open(page);

    await plugin(page, 'Quality').check();
    await plugin(page, 'On-call').uncheck();
    await plugin(page, 'On-call').check();

    // The order of the clicks does not matter. The app has its plugins in a fixed order.
    await expect(headers(app)).toHaveText(['Service', 'Owner', 'On call', 'Tests']);
    await expect(summary(app)).toHaveText('2 of 3 services have green tests.');
  });

  test('two summaries for an input that takes one stop the app', async ({ page }) => {
    const app = await open(page);

    await plugin(page, 'Costs').check();
    await plugin(page, 'Quality').check();

    await expect(app.getByRole('heading', { name: 'App startup failed' })).toBeVisible();
    await expect(app).toContainText(
      "EXTENSION_ATTACHMENT_CONFLICT: expected at most one 'summary' input but received multiple: 'service-summary:costs', 'service-summary:quality'",
    );
    await expect(table(app)).toHaveCount(0);
    // The tree of extensions is there without the page.
    await expect(attached(page, 'summary')).toHaveText([
      'service-summary:costs (plugin costs)',
      'service-summary:quality (plugin quality)',
    ]);
  });

  test('the config of the app turns one summary off, and the app starts', async ({ page }) => {
    const app = await open(page);
    await plugin(page, 'Costs').check();
    await plugin(page, 'Quality').check();
    await expect(app.getByRole('heading', { name: 'App startup failed' })).toBeVisible();

    await config(page).check();

    await expect(page.getByLabel('app-config.yaml')).toHaveText(
      /app:\s+extensions:\s+- service-summary:quality: false/,
    );
    await expect(headers(app)).toHaveText([
      'Service',
      'Owner',
      'On call',
      'Cost per month',
      'Tests',
    ]);
    await expect(summary(app)).toHaveText('3 services cost 695 € per month.');
    await expect(attached(page, 'summary')).toHaveText([
      'service-summary:quality (plugin quality, turned off)',
      'service-summary:costs (plugin costs)',
    ]);

    // Without the config, the conflict is back.
    await config(page).uncheck();
    await expect(app.getByRole('heading', { name: 'App startup failed' })).toBeVisible();
  });

  test('the page works without any other plugin', async ({ page }) => {
    const app = await open(page);

    await plugin(page, 'On-call').uncheck();

    await expect(headers(app)).toHaveText(['Service', 'Owner']);
    await expect(summary(app)).toHaveText('3 services.');
    await expect(attached(page, 'columns')).toHaveText([
      'Nothing is attached. The table has the columns of the plugin.',
    ]);
  });
});

test.describe('packaging and publishing a plugin', () => {
  const title = 'Package portal';

  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/publishing-a-plugin/');
    return started(page);
  }

  /** A choice of the config starts the app again, on its page with the plugins. */
  async function started(page: Page): Promise<Locator> {
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(plugins(app)).toBeVisible();
    return app;
  }

  const plugins = (app: Locator) => app.getByRole('table', { name: 'Plugins' });
  /** The cells of the row of a plugin, after the cell with its ID. */
  const info = (app: Locator, pluginId: string) =>
    plugins(app)
      .getByRole('row', { name: new RegExp(`^${pluginId} `) })
      .getByRole('cell');
  const pluginIds = (app: Locator) => plugins(app).getByRole('rowheader');
  const navigation = (app: Locator) =>
    app.getByRole('navigation', { name: 'App navigation' }).getByRole('link');
  const choose = (page: Page, label: string) =>
    page
      .getByRole('group', { name: 'Config of the app' })
      .getByRole('button', { name: label, exact: true })
      .click();
  const config = (page: Page) => page.getByLabel('app-config.yaml');

  test('the app installs the plugins of its dependencies that have a default export', async ({
    page,
  }) => {
    const app = await open(page);

    await expect(page.getByLabel('The package.json of the app')).toContainText(
      '"@acme/backstage-plugin-notes": "*"',
    );
    await expect(config(page)).toHaveText(/packages: all/);
    await expect(navigation(app)).toHaveText(['Releases', 'On call', 'Costs', 'Plugins']);
    // The package of the notes plugin is a dependency, but its plugin is a named export.
    await expect(pluginIds(app)).toHaveText(['about', 'app', 'costs', 'on-call', 'releases']);
  });

  test('the app knows the package of a plugin from its package.json', async ({ page }) => {
    const app = await open(page);

    await expect(info(app, 'releases')).toHaveText([
      '@acme/backstage-plugin-releases',
      '1.4.0',
      'The releases of a service, and who made them',
      '',
      'Homepage, Repository',
    ]);
    await expect(info(app, 'costs')).toHaveText(['Not known', '', '', '', '']);
  });

  test('the owner and a link come from the catalog-info.yaml of the package', async ({ page }) => {
    const app = await open(page);

    await expect(info(app, 'on-call')).toHaveText([
      '@internal/backstage-plugin-on-call',
      '0.3.2',
      'Who is on call for a team',
      'group:default/team-checkout',
      'Runbook',
    ]);
  });

  test('a discovered plugin works like any other', async ({ page }) => {
    const app = await open(page);

    await navigation(app).filter({ hasText: 'Releases' }).click();

    await expect(app.getByText('Shop API, version 42, by Grace Hopper.')).toBeVisible();
  });

  test('without app.packages the app has only the plugins of its code', async ({ page }) => {
    await open(page);

    await choose(page, 'No app.packages');
    const app = await started(page);

    await expect(config(page)).not.toContainText('packages');
    await expect(pluginIds(app)).toHaveText(['about', 'app']);
    await expect(navigation(app)).toHaveText(['Plugins']);
  });

  test('include and exclude are lists of package names', async ({ page }) => {
    await open(page);

    await choose(page, 'include');
    let app = await started(page);
    await expect(config(page)).toContainText("- '@acme/backstage-plugin-releases'");
    await expect(pluginIds(app)).toHaveText(['about', 'app', 'releases']);

    await choose(page, 'exclude');
    app = await started(page);
    await expect(pluginIds(app)).toHaveText(['about', 'app', 'costs', 'releases']);
    await expect(navigation(app)).toHaveText(['Releases', 'Costs', 'Plugins']);
  });

  test('the config of the app adds the info that a plugin does not have', async ({ page }) => {
    await open(page);

    await choose(page, 'pluginOverrides');
    const app = await started(page);

    await expect(info(app, 'costs')).toHaveText([
      'Not known',
      '',
      'Costs, by the finance team',
      'group:default/team-finance',
      '',
    ]);
    // The other plugins keep what their packages say.
    await expect(info(app, 'on-call').nth(3)).toHaveText('group:default/team-checkout');
  });
});
