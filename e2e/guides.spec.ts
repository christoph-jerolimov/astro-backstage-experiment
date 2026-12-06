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
