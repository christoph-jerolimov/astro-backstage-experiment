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

test.describe('the software catalog', () => {
  const POST = 'software-catalog';

  /** The app is ready when the page of the catalog plugin has its title. */
  async function openCatalogApp(page: Page, title: string): Promise<Locator> {
    const app = await openApp(page, POST, title);
    await expect(app.getByRole('heading', { level: 1, name: 'Catalog' })).toBeVisible();
    return app;
  }

  /** The picture of the relations of an entity, of the catalog graph plugin. */
  const graph = (app: Locator) => app.locator('svg').filter({ hasText: 'ownedBy' }).first();

  test('the catalog shows the relations of an entity, and what a team owns', async ({ page }) => {
    const app = await openCatalogApp(page, 'Software catalog app');
    await expect(app.getByRole('heading', { name: 'All Components (3)' }).first()).toBeVisible();

    await app.getByRole('link', { name: 'Shop frontend' }).first().click();
    await expect(entityTitle(app)).toHaveText('Shop frontend');
    // The picture of the catalog graph plugin has an entity for every relation of the file.
    await expect(app.getByRole('heading', { level: 3, name: 'Relations' })).toBeVisible();
    await expect(graph(app)).toContainText('consumesApi');
    await expect(graph(app)).toContainText('Orders API');

    // The cards of the org plugin: the members of a team, and what it owns. Team Web owns
    // the website. The services belong to the other team.
    await app.getByRole('link', { name: 'Team Web' }).first().click();
    await expect(entityTitle(app)).toHaveText('Team Web');
    await expect(app.getByText('Team Web members (1 of 1)')).toBeVisible();
    await expect(app.getByRole('link', { name: 'ada@example.com' })).toBeVisible();
    await expect(app.getByText('WEBSITE', { exact: true })).toBeVisible();
    await expect(app.getByText('SERVICES', { exact: true })).toHaveCount(0);
  });

  test.describe('the editor', () => {
    const file = (page: Page) => page.getByRole('textbox', { name: 'catalog-info.yaml' });
    const example = (page: Page, name: string) =>
      page.getByRole('group', { name: 'Examples' }).getByRole('button', { name });
    const status = (page: Page) => page.getByText(/^The catalog has \d+ entities\./);
    const open = (page: Page) => openCatalogApp(page, 'Catalog editor app');

    test('starts with a component, on the page of its entity', async ({ page }) => {
      const app = await open(page);

      await expect(file(page)).toHaveValue(/^apiVersion: backstage.io\/v1alpha1\nkind: Component/);
      await expect(status(page)).toHaveText(
        'The catalog has 13 entities. From this file: Component Shop search.',
      );
      await expect(entityTitle(app)).toHaveText('Shop search');
      // The other end of the relation is on the entity of another file.
      await app.getByRole('link', { name: 'Shop API' }).first().click();
      await expect(entityTitle(app)).toHaveText('Shop API');
      await expect(graph(app)).toContainText('Shop search');
    });

    test('reads a file with two entities', async ({ page }) => {
      const app = await open(page);
      await example(page, 'A team and a person').click();

      await expect(status(page)).toHaveText(
        'The catalog has 14 entities. From this file: Group Team Search, User Margaret.',
      );
      await expect(entityTitle(app)).toHaveText('Team Search');
      await expect(app.getByText('Team Search members (1 of 1)')).toBeVisible();
      // The parent is a link to the group of another file, which has the new team as a child.
      await app.getByRole('link', { name: 'Team Web' }).first().click();
      await expect(entityTitle(app)).toHaveText('Team Web');
      await expect(app.getByRole('link', { name: 'Team Search' }).first()).toBeVisible();
    });

    test('reads the changes of a reader', async ({ page }) => {
      const app = await open(page);
      await expect(app.getByRole('link', { name: 'Team Web' }).first()).toBeVisible();

      const text = await file(page).inputValue();
      await file(page).fill(
        text.replace('owner: team-web', 'owner: team-backend').replace('Shop search', 'Finder'),
      );
      await page.getByRole('button', { name: 'Read the file' }).click();

      await expect(status(page)).toHaveText(/From this file: Component Finder\.$/);
      await expect(entityTitle(app)).toHaveText('Finder');
      await expect(app.getByRole('link', { name: 'Team Backend' }).first()).toBeVisible();
    });

    test('takes an entity with a relation to nothing, and its page warns', async ({ page }) => {
      const app = await open(page);
      await example(page, 'An owner that is missing').click();

      await expect(status(page)).toBeVisible();
      await expect(app.getByText("which can't be found in the catalog")).toBeVisible();
      await expect(
        app.getByText('Entities not found are: group:default/team-nobody'),
      ).toBeVisible();
    });

    test('does not take a file that breaks the rules of the catalog', async ({ page }) => {
      const app = await open(page);
      await example(page, 'A component without a type').click();

      // The message of the validator of Backstage.
      await expect(page.getByRole('alert')).toHaveText(
        "The catalog does not take this file. Component shop-search: /spec must have required property 'type' - missingProperty: type",
      );
      await expect(status(page)).toHaveCount(0);
      // The catalog still has the entity from before.
      await expect(entityTitle(app)).toHaveText('Shop search');
      await expect(app.getByRole('link', { name: 'Team Web' }).first()).toBeVisible();

      await file(page).fill('kind: [');
      await page.getByRole('button', { name: 'Read the file' }).click();
      await expect(page.getByRole('alert')).toContainText('The catalog does not take this file.');
      await expect(page.getByRole('alert')).not.toContainText('required property');

      await file(page).fill('');
      await page.getByRole('button', { name: 'Read the file' }).click();
      await expect(page.getByRole('alert')).toContainText('The file has no entity');

      // A file that is right again takes the message away.
      await example(page, 'An API').click();
      await expect(page.getByRole('alert')).toHaveCount(0);
      await expect(entityTitle(app)).toHaveText('Search API');
    });
  });
});

test.describe('the search', () => {
  async function open(page: Page): Promise<Locator> {
    const app = await openApp(page, 'backstage-search', 'Search app');
    await expect(results(app)).toHaveCount(11);
    return app;
  }

  const field = (app: Locator) => app.getByRole('textbox', { name: 'Search' });
  const results = (app: Locator) => app.getByRole('article').getByRole('listitem');
  const titles = (app: Locator) => results(app).getByRole('link');
  const collator = (page: Page, name: string) =>
    page.getByRole('group', { name: 'Collators of the search backend' }).getByLabel(name);

  test('finds entities, pages of the documentation and questions', async ({ page }) => {
    const app = await open(page);

    await field(app).fill('invoice');
    await expect(titles(app)).toHaveText(['Invoice worker', 'Who do I ask about invoices?']);
    // Every plugin shows its results in its own way.
    await expect(results(app).first()).toContainText('Kind: Component');
    await expect(results(app).last()).toContainText('Question from the FAQ, result 2');

    // The search reads the text of the documentation.
    await field(app).fill('token');
    await expect(titles(app)).toHaveText(['Shop API | shop-api docs']);
    await titles(app).click();
    await expect(app.getByText('Every request needs a token.')).toBeVisible();
  });

  test('a result of the FAQ leads to the page of its plugin', async ({ page }) => {
    const app = await open(page);

    await field(app).fill('deploy');
    await expect(titles(app)).toHaveText([
      'Deployments | shop-api docs',
      'How do I deploy the shop?',
    ]);
    await titles(app).last().click();
    await expect(nav(app).getByRole('link', { name: 'FAQ' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('filters by the type of the results and by fields of entities', async ({ page }) => {
    const app = await open(page);

    await app.getByText('Documentation', { exact: true }).click();
    await expect(titles(app)).toHaveText([
      'Shop API | shop-api docs',
      'Deployments | shop-api docs',
    ]);

    await app.getByText('Software Catalog', { exact: true }).click();
    await expect(results(app)).toHaveCount(7);
    await app.getByRole('checkbox', { name: 'experimental' }).check();
    await expect(titles(app)).toHaveText(['Invoice worker']);
  });

  test('the index has the documents of the collators that are turned on', async ({ page }) => {
    const app = await open(page);

    const index = page.locator('details').filter({ hasText: /^The index has/ });
    await expect(index.locator('summary')).toHaveText('The index has 11 documents');
    await index.locator('summary').click();
    await expect(index.locator('tbody tr')).toHaveCount(11);
    await expect(index.locator('tbody tr').last()).toContainText('faq');
    await expect(index.locator('tbody tr').last()).toContainText('/faq');

    await collator(page, 'TechDocs').uncheck();
    await expect(index.locator('summary')).toHaveText('The index has 9 documents');
    await expect(index.locator('tbody tr')).toHaveCount(9);
    // The app starts again, and its search has nothing from the documentation.
    await expect(results(app)).toHaveCount(9);
    await field(app).fill('token');
    await expect(results(app)).toHaveCount(0);

    await collator(page, 'Catalog').uncheck();
    await collator(page, 'FAQ').uncheck();
    await expect(index.locator('summary')).toHaveText('The index has 0 documents');
    await expect(results(app)).toHaveCount(0);
  });

  test('the picture has the three steps of a document', async ({ page }) => {
    await page.goto('/blog/backstage-search/');

    await expect(
      page.getByRole('list', { name: 'From a source to a result' }).locator('> li p:first-child'),
    ).toHaveText(['1. Collators', '2. The index', '3. The search page']);
  });
});
