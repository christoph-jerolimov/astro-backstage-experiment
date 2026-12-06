import { expect, test, type Locator, type Page } from '@playwright/test';

// The posts of the series for people who are new to Backstage. Their apps have the real
// plugins of Backstage, and a catalog that is read from YAML files.

async function openApp(page: Page, post: string, title: string): Promise<Locator> {
  await page.goto(`/blog/${post}/`);
  const app = page.locator(`[data-backstage-app="${title}"]`);
  await expect(nav(app)).toBeVisible();
  return app;
}

function nav(app: Locator): Locator {
  return app.getByRole('navigation', { name: 'App navigation' });
}

async function navigate(app: Locator, name: string) {
  await nav(app).getByRole('link', { name }).click();
  await expect(nav(app).getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
}

/** The title of the entity whose page the app shows. */
function entityTitle(app: Locator): Locator {
  return app.getByRole('main').getByRole('heading', { level: 2 }).first();
}

test.describe('what is Backstage', () => {
  const open = (page: Page) => openApp(page, 'what-is-backstage', 'Developer portal');

  test('the portal has a home page, a catalog, templates and a search', async ({ page }) => {
    const app = await open(page);

    await expect(nav(app).getByRole('link')).toHaveText(['Home', 'Catalog', 'Create', 'Search']);
    // The portal starts with the home page and its two widgets.
    await expect(app.getByRole('link', { name: /Pipelines/ })).toHaveAttribute(
      'href',
      'https://ci.example.com',
    );
    await expect(app.getByText('Click the star beside an entity name')).toBeVisible();
  });

  test('the catalog has the entities of the YAML files, with relations', async ({ page }) => {
    const app = await open(page);
    await navigate(app, 'Catalog');

    await expect(app.getByRole('heading', { name: 'All Components (3)' }).first()).toBeVisible();
    await app.getByRole('link', { name: 'Shop API' }).first().click();
    await expect(entityTitle(app)).toHaveText('Shop API');

    // `dependsOn` of the file is a relation of the entity, to a component and to a resource.
    for (const card of ['Depends on components', 'Depends on resources']) {
      await expect(app.getByRole('heading', { level: 3, name: card })).toBeVisible();
    }
    await expect(app.getByRole('rowheader')).toHaveText(['Invoice worker', 'Orders database']);

    // The owner and the system of the file are links to their entities.
    await app.getByRole('link', { name: 'Shop', exact: true }).first().click();
    await expect(entityTitle(app)).toHaveText('Shop');
    await expect(app.getByText('Everything that the online shop needs to run.')).toBeVisible();
  });

  test('a starred entity is on the home page', async ({ page }) => {
    const app = await open(page);
    await navigate(app, 'Catalog');
    await app.getByRole('link', { name: 'Invoice worker' }).first().click();
    await expect(entityTitle(app)).toHaveText('Invoice worker');
    await app.getByRole('button', { name: 'Add to favorites' }).click();
    await expect(app.getByRole('button', { name: 'Remove from favorites' })).toBeVisible();

    await navigate(app, 'Home');
    await expect(app.getByText('Click the star beside an entity name')).toHaveCount(0);
    // The entry of the widget leads to the entity.
    await app.getByText('Invoice worker', { exact: true }).click();
    await expect(entityTitle(app)).toHaveText('Invoice worker');
  });

  test('the template has a form, and its steps run', async ({ page }) => {
    const app = await open(page);
    await navigate(app, 'Create');

    await app.getByRole('button', { name: 'Choose' }).click();
    await expect(app.getByRole('heading', { name: 'New service' })).toBeVisible();
    await app.getByLabel('Name').fill('shop-search');
    await app.getByRole('button', { name: 'Next' }).click();
    await app.getByRole('button', { name: 'Review' }).click();
    await app.getByRole('button', { name: 'Create' }).click();

    // The log has the input of every step, with the values of the form.
    await expect(app.getByText('Finished step Register in the catalog')).toBeVisible();
    await expect(app.getByText(/"name":"shop-search"/)).toBeVisible();
    await expect(app.getByRole('link', { name: /Repository/ })).toHaveAttribute(
      'href',
      'https://github.com/example/shop-search',
    );
  });

  test('the search finds entities of the catalog', async ({ page }) => {
    const app = await open(page);
    await navigate(app, 'Search');

    await app.getByRole('textbox', { name: 'Search' }).fill('invoice');
    const results = app.getByRole('article').getByRole('listitem');
    await expect(results).toHaveCount(1);
    await expect(results.getByRole('link')).toHaveText('Invoice worker');

    await results.getByRole('link').click();
    await expect(entityTitle(app)).toHaveText('Invoice worker');
  });
});

test.describe('how Backstage works', () => {
  const open = (page: Page) => openApp(page, 'how-backstage-works', 'How it works app');
  const plugin = (page: Page, name: string) => page.getByRole('checkbox', { name });
  const source = (page: Page) => page.getByLabel('packages/app/src/App.tsx');
  const requests = (page: Page) => page.getByRole('log', { name: /^Requests to the backend/ });

  test('the app has the pages of the plugins that are turned on', async ({ page }) => {
    const app = await open(page);
    await expect(nav(app).getByRole('link')).toHaveText(['Home', 'Catalog', 'Create', 'Search']);
    await expect(source(page)).toContainText(
      'features: [homePlugin, catalogPlugin, scaffolderPlugin, searchPlugin],',
    );

    await plugin(page, 'Search').uncheck();
    await expect(nav(app).getByRole('link')).toHaveText(['Home', 'Catalog', 'Create']);
    await expect(source(page)).not.toContainText('searchPlugin');

    // The scaffolder needs the catalog, and goes with it.
    await plugin(page, 'Catalog').uncheck();
    await expect(plugin(page, 'Scaffolder')).not.toBeChecked();
    await expect(nav(app).getByRole('link')).toHaveText(['Home']);
    await expect(source(page)).toContainText('features: [homePlugin],');

    // An app without plugins starts, and has no page.
    await plugin(page, 'Home').uncheck();
    await expect(app.getByText('PAGE NOT FOUND')).toBeVisible();
    await expect(source(page)).toContainText('features: [],');

    // And the scaffolder brings the catalog. The app starts with the first of its pages.
    await plugin(page, 'Scaffolder').check();
    await expect(plugin(page, 'Catalog')).toBeChecked();
    await expect(nav(app).getByRole('link')).toHaveText(['Catalog', 'Create']);
    await expect(nav(app).getByRole('link', { name: 'Catalog' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('the list has the requests that the pages send', async ({ page }) => {
    const app = await open(page);
    await expect(page.getByText('Requests to the backend: 0')).toBeVisible();
    await expect(requests(page)).toContainText('No requests so far.');

    await navigate(app, 'Catalog');
    await expect(requests(page)).toContainText('/api/catalog/entities/by-query');
    await expect(requests(page)).toContainText('/api/catalog/entity-facets');
    await expect(page.getByText('Requests to the backend: 0')).toHaveCount(0);

    await app.getByRole('link', { name: 'Shop API' }).first().click();
    await expect(entityTitle(app)).toHaveText('Shop API');
    await expect(requests(page)).toContainText(
      '/api/catalog/entities/by-name/component/default/shop-api',
    );

    // The page is done, and sends no more requests: the list stays empty.
    await page.getByRole('button', { name: 'Clear the list' }).click();
    await expect(page.getByText('Requests to the backend: 0')).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.getByText('Requests to the backend: 0')).toBeVisible();

    await navigate(app, 'Search');
    await app.getByRole('textbox', { name: 'Search' }).fill('invoice');
    await expect(requests(page)).toContainText('GET/api/search/query?term=invoice');
  });

  test('the picture names the plugins of the app and of the backend', async ({ page }) => {
    await page.goto('/blog/how-backstage-works/');

    const figure = page.getByRole('figure');
    await expect(figure.getByRole('list', { name: 'Plugins of the app' })).toContainText('home');
    await expect(figure.getByRole('list', { name: 'Plugins of the backend' })).toContainText(
      'auth',
    );
  });
});
