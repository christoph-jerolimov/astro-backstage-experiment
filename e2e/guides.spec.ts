import { expect, test, type Locator, type Page } from '@playwright/test';

// The guides for plugin developers. Their apps have a plugin of the post beside the real
// plugins of Backstage.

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
