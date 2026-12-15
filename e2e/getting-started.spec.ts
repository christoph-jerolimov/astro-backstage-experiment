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

test.describe('the home page', () => {
  const open = (page: Page) => openApp(page, 'home-page', 'Home app');

  /** The titles of the widgets on the home page, in the order of the page. */
  const widgets = (app: Locator) => app.locator('.MuiCardHeader-title');

  /** The panel of the blog below the first app. */
  function storage(page: Page) {
    return {
      count: page.locator('#user-storage'),
      entries: page.getByRole('list', { name: /^The storage of this user/ }).getByRole('listitem'),
      empty: page.getByRole('button', { name: 'Empty the storage' }),
    };
  }

  test('starts with the layout of the config and an empty storage', async ({ page }) => {
    const app = await open(page);

    await expect(app.getByPlaceholder('Search in Home app')).toBeVisible();
    await expect(widgets(app)).toHaveText([
      'Toolkit',
      'Your Starred Entities',
      'Recently Visited',
      'Most Visited',
    ]);
    // Two widgets of the config are next to each other: the grid has twelve columns.
    const [toolkit, starred] = await Promise.all(
      ['Toolkit', 'Your Starred Entities'].map((name) =>
        widgets(app).filter({ hasText: name }).boundingBox(),
      ),
    );
    if ((page.viewportSize()?.width ?? 0) >= 1024) {
      expect(starred!.y).toBe(toolkit!.y);
      expect(starred!.x).toBeGreaterThan(toolkit!.x);
    }
    await expect(app.getByText('There are no visits to show yet.')).toHaveCount(2);
    await expect(storage(page).count).toHaveText('The storage of this user: 0 values');
    await expect(storage(page).empty).toBeDisabled();
  });

  test('remembers the pages that a user opens', async ({ page }) => {
    const app = await open(page);
    await navigate(app, 'Catalog');
    await app.getByRole('link', { name: 'Shop API' }).first().click();
    await expect(entityTitle(app)).toHaveText('Shop API');
    await navigate(app, 'Home');

    // Both widgets have the page of the entity and the catalog, and not the home page.
    for (const name of ['Shop API', 'catalog']) {
      await expect(app.getByRole('link', { name, exact: true })).toHaveCount(2);
    }
    await expect(app.getByRole('link', { name: 'home', exact: true })).toHaveCount(0);
    await expect(app.getByText('1 time')).toHaveCount(2);
    await expect(storage(page).entries).toHaveText([/^The visited pages/]);

    // A visit leads back to its page.
    await app.getByRole('link', { name: 'Shop API', exact: true }).first().click();
    await expect(entityTitle(app)).toHaveText('Shop API');
  });

  test('lists the entities that a user starred in the catalog', async ({ page }) => {
    const app = await open(page);
    await navigate(app, 'Catalog');
    await app.getByRole('link', { name: 'Invoice worker' }).first().click();
    await expect(entityTitle(app)).toHaveText('Invoice worker');
    await app.getByRole('button', { name: 'Add to favorites' }).click();
    await navigate(app, 'Home');

    await expect(app.getByText('Click the star beside an entity name')).toHaveCount(0);
    await expect(storage(page).entries.filter({ hasText: 'The starred entities' })).toHaveCount(1);
    await app.getByText('Invoice worker', { exact: true }).first().click();
    await expect(entityTitle(app)).toHaveText('Invoice worker');
  });

  test('the search field leads to the search page', async ({ page }) => {
    const app = await open(page);
    await app.getByPlaceholder('Search in Home app').fill('invoice');
    await app.getByPlaceholder('Search in Home app').press('Enter');

    await expect(nav(app).getByRole('link', { name: 'Search' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(app.getByRole('article').getByRole('listitem')).toHaveCount(1);
  });

  test('a user changes the page, and the storage keeps the layout', async ({ page }) => {
    const app = await open(page);
    await app.getByRole('button', { name: 'Edit' }).click();
    await app.getByRole('button', { name: 'Clear all' }).click();
    await expect(widgets(app)).toHaveCount(0);

    // The dialog lists all widgets that the plugins of the app have.
    await app.getByRole('button', { name: 'Add widget' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('button')).toHaveText([
      /^Toolkit/,
      /^Your Starred Entities/,
      /^Most Visited/,
      /^Recently Visited/,
      /^Search/,
    ]);
    await dialog.getByRole('button', { name: /^Toolkit/ }).click();
    await app.getByRole('button', { name: 'Save' }).click();
    await expect(widgets(app)).toHaveText(['Toolkit']);

    const { entries, empty } = storage(page);
    await expect(entries).toHaveText([/^The layout of the home page/]);
    await entries.getByText('The layout of the home page').click();
    await expect(entries.locator('pre')).toContainText('"id": "HomePageToolkit__');

    // The layout is still there after a visit of another page.
    await navigate(app, 'Catalog');
    await navigate(app, 'Home');
    await expect(widgets(app)).toHaveText(['Toolkit']);

    // Without the stored layout, the page is the one of the config again.
    await empty.click();
    await expect(widgets(app)).toHaveCount(4);
    await expect(storage(page).count).toHaveText('The storage of this user: 0 values');
  });

  test.describe('with other default layouts', () => {
    async function openLayouts(page: Page) {
      const app = await openApp(page, 'home-page', 'Home layouts app');
      const choices = page.getByRole('group', { name: 'Default layouts of the home page' });
      const config = page.getByLabel('app-config.yaml');
      return { app, choices, config };
    }

    test('the first config has two widgets', async ({ page }) => {
      const { app, config } = await openLayouts(page);

      await expect(config).toContainText('- component: HomePageToolkit');
      await expect(app.getByPlaceholder('Search in Home layouts app')).toBeVisible();
      await expect(widgets(app)).toHaveText(['Toolkit']);
    });

    test('a widget of the config can be fixed', async ({ page }) => {
      const { app, choices, config } = await openLayouts(page);
      await choices.getByRole('button', { name: 'A search that stays' }).click();

      await expect(config).toContainText('deletable: false');
      await expect(widgets(app)).toHaveText(['Your Starred Entities', 'Recently Visited']);
      // In the edit mode, two of the three widgets have a button to delete them.
      await app.getByRole('button', { name: 'Edit' }).click();
      await expect(app.getByRole('button', { name: 'Save' })).toBeVisible();
      await expect(app.getByRole('button', { name: 'Delete widget' })).toHaveCount(2);
    });

    test('without a default the page is empty', async ({ page }) => {
      const { app, choices, config } = await openLayouts(page);
      await choices.getByRole('button', { name: 'No default' }).click();

      await expect(config).toHaveCount(0);
      await expect(app.getByText('No widgets added.')).toBeVisible();
      await expect(app.getByRole('button', { name: 'Add widget' })).toBeVisible();
    });
  });
});

test.describe('software templates', () => {
  const open = (page: Page) => openApp(page, 'software-templates', 'Templates app');

  /** The lines of the log of a task. */
  const log = (app: Locator) => app.getByText(/^\d{4}-\d{2}-\d{2}T\S+ /);

  /** Fills in the form of the template of the post, and creates the service. */
  async function create(app: Locator, name: string, options: { database?: boolean } = {}) {
    await app.getByRole('button', { name: 'Choose' }).click();
    await app.getByLabel('Name').fill(name);
    await app.getByLabel('Description').fill('Exports: orders, as files');
    await app.getByRole('button', { name: 'Next' }).click();
    if (options.database) {
      await app.getByText('With a database').click();
    }
    await app.getByRole('button', { name: 'Review' }).click();
    await app.getByRole('button', { name: 'Create' }).click();
    await expect(app.getByRole('button', { name: 'Start Over' })).toBeVisible();
  }

  test('the template makes a repository with the values of the form', async ({ page }) => {
    const app = await open(page);
    const count = page.locator('#repositories');
    await expect(count).toHaveText('Repositories that the template has made: 0');

    await create(app, 'orders-export');

    await expect(log(app).filter({ hasText: 'info:' })).toHaveText([
      /Wrote 2 files from \.\/skeleton$/,
      /Created the repository example\/orders-export with 2 files$/,
      /Registered component:default\/orders-export from catalog-info\.yaml of example\/orders-export$/,
    ]);
    // The step with a condition did not run.
    await expect(log(app).filter({ hasText: 'Skipping step Ask for a database' })).toHaveCount(1);

    await expect(count).toHaveText('Repositories that the template has made: 1');
    const repository = page.getByRole('list', { name: /^Repositories/ }).getByRole('listitem');
    await expect(repository).toContainText('example/orders-export');
    await repository.getByText('catalog-info.yaml').click();
    await expect(repository.locator('pre').first()).toContainText('name: orders-export');
    // The filter `dump` put the description in quotes, it has a colon.
    await expect(repository.locator('pre').first()).toContainText(
      'description: "Exports: orders, as files"',
    );
  });

  test('the new component is in the catalog of the app', async ({ page }) => {
    const app = await open(page);
    await create(app, 'orders-export');

    await app.getByRole('link', { name: 'Open in the catalog' }).click();
    await expect(entityTitle(app)).toHaveText('orders-export');
    await expect(app.getByText('Exports: orders, as files')).toBeVisible();

    // The owner of the form is a relation of the component, to an entity of the catalog.
    await expect(app.getByRole('link', { name: 'Team Backend' }).first()).toBeVisible();

    // The list of the catalog has the three components of the shop, and the new one.
    await navigate(app, 'Catalog');
    await expect(app.getByRole('heading', { name: 'All Components (4)' }).first()).toBeVisible();
    await expect(app.getByRole('link', { name: 'orders-export' })).toBeVisible();
  });

  test('a step with a condition runs when the condition is true', async ({ page }) => {
    const app = await open(page);
    await create(app, 'orders-export', { database: true });

    await expect(
      log(app).filter({ hasText: 'The team of the databases gets a ticket for orders-export.' }),
    ).toHaveCount(1);
  });

  test('a task fails at the step that can not do its work', async ({ page }) => {
    const app = await open(page);
    await create(app, 'orders-export');
    await navigate(app, 'Create');
    await create(app, 'orders-export');

    await expect(
      log(app).filter({ hasText: 'error: The repository example/orders-export already exists' }),
    ).toHaveCount(1);
    await expect(log(app).filter({ hasText: 'Register in the catalog' })).toHaveCount(0);
    await expect(app.getByRole('link', { name: 'Open in the catalog' })).toHaveCount(0);
    await expect(page.locator('#repositories')).toHaveText(
      'Repositories that the template has made: 1',
    );
  });

  test.describe('the editor for parameters', () => {
    async function openEditor(page: Page) {
      const app = await openApp(page, 'software-templates', 'Template form app');
      return {
        app,
        examples: page.getByRole('group', { name: 'Example forms' }),
        text: page.getByLabel('The parameters of the template'),
        show: page.getByRole('button', { name: 'Show the form' }),
      };
    }

    test('starts with a form for the first example', async ({ page }) => {
      const { app, text } = await openEditor(page);

      await expect(text).toHaveValue(/^- title: Texts and numbers/);
      await expect(app.getByLabel('Name')).toBeVisible();
      await expect(app.getByLabel('Replicas')).toHaveValue('2');
      await expect(page.getByRole('status').filter({ hasText: 'The form has' })).toHaveText(
        'The form has 1 page, and a page to review the values.',
      );
    });

    test('the template gets the values of the form', async ({ page }) => {
      const { app, examples } = await openEditor(page);
      await examples.getByRole('button', { name: 'Choices' }).click();
      await app.getByText('staging').click();
      await app.getByRole('button', { name: 'Review' }).click();
      await app.getByRole('button', { name: 'Create' }).click();

      await expect(log(app).filter({ hasText: 'info:' })).toHaveText(
        /info: \{"language":"go","public":false,"environments":\["staging"\]\}$/,
      );
    });

    test('the schema checks the values', async ({ page }) => {
      const { app, examples } = await openEditor(page);
      await examples.getByRole('button', { name: 'Rules' }).click();
      await app.getByLabel('Name').fill('A');
      await app.getByRole('button', { name: 'Review' }).click();

      await expect(app.getByText("'Name' must NOT have fewer than 3 characters")).toBeVisible();
      await expect(app.getByRole('button', { name: 'Create' })).toHaveCount(0);

      await app.getByLabel('Name').fill('orders');
      await app.getByRole('button', { name: 'Review' }).click();
      await expect(app.getByRole('button', { name: 'Create' })).toBeVisible();
    });

    test('a field can depend on another field', async ({ page }) => {
      const { app, examples } = await openEditor(page);
      await examples.getByRole('button', { name: 'Two pages' }).click();
      await expect(page.getByRole('status').filter({ hasText: 'The form has' })).toContainText(
        '2 pages',
      );
      await app.getByLabel('Name').fill('orders');
      await app.getByRole('button', { name: 'Next' }).click();

      await expect(app.getByText('Engine')).toHaveCount(0);
      await app.getByText('With a database').click();
      await expect(app.getByText('Engine')).toBeVisible();
    });

    test('text that is not a list of pages gets a message, and the form stays', async ({
      page,
    }) => {
      const { app, text, show } = await openEditor(page);
      await text.fill('- title: [');
      await show.click();
      await expect(page.getByRole('alert').filter({ hasText: 'parameters' })).toContainText(
        'These are not the parameters of a template.',
      );
      await expect(app.getByLabel('Name')).toBeVisible();

      await text.fill('- title: One field\n  properties:\n    city:\n      type: string\n');
      await show.click();
      await expect(app.getByLabel('city')).toBeVisible();
      await expect(app.getByLabel('Name')).toHaveCount(0);
    });
  });
});

test.describe('notifications and signals', () => {
  const post = 'notifications-and-signals';
  const open = (page: Page) => openApp(page, post, 'Notifications app');

  /** The heading of the list, with the number of notifications in it. */
  const unread = (app: Locator, count: number) =>
    app.getByRole('heading', { name: `Unread notifications (${count})` });
  const row = (app: Locator, title: string) => app.getByRole('row').filter({ hasText: title });
  const send = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
  const sent = (page: Page) => page.locator('#notification-sent');

  /** Chooses a view of the list: unread, read, saved or all notifications. */
  async function view(page: Page, app: Locator, from: string, to: string) {
    await app.getByRole('button', { name: from }).click();
    await page.getByRole('option', { name: to, exact: true }).click();
  }

  test('the page lists the notifications of the user', async ({ page }) => {
    const app = await open(page);

    await expect(unread(app, 2)).toBeVisible();
    // The newest one is on top. The origin is the backend plugin that sent it.
    await expect(row(app, 'Shop API has new documentation')).toContainText(
      'plugin:techdocs•docs•2 hours ago',
    );
    await expect(row(app, 'Welcome to the portal')).toContainText(
      'plugin:portal•portal•3 days ago',
    );
    await expect(sent(page)).toHaveText(/^Nothing sent yet\./);
  });

  test('a notification for the user arrives with a signal', async ({ page }) => {
    const app = await open(page);
    await expect(unread(app, 2)).toBeVisible();

    await send(page, 'To you').click();
    await expect(sent(page)).toHaveText(
      'The catalog has 1 user for it: you. The backend stored it. ' +
        'A signal told the app, and an open page shows it within two seconds.',
    );
    // Nobody reloads the page: the signal makes it load its list again.
    await expect(unread(app, 3)).toBeVisible();
    await expect(row(app, 'Invoice worker has a new owner')).toContainText('plugin:catalog');

    // The title is the link of the notification, to a page of the app.
    await app.getByRole('link', { name: 'Invoice worker has a new owner' }).click();
    await expect(entityTitle(app)).toHaveText('Invoice worker');
  });

  test('the catalog finds the users of a component, and a scope replaces', async ({ page }) => {
    const app = await open(page);
    await expect(unread(app, 2)).toBeVisible();

    await send(page, 'To the owners of Shop API').click();
    await expect(sent(page)).toHaveText(
      /^The catalog has 3 users for it: grace, linus, you\. The backend stored it\./,
    );
    await expect(unread(app, 3)).toBeVisible();

    // The panel shows the call of the backend plugin.
    await page.getByText('The call of plugin:pipelines').click();
    await expect(page.locator('details pre')).toContainText("scope: 'pipeline:shop-api'");

    // The same scope again: the notification is replaced, the list does not grow.
    await send(page, 'To the owners of Shop API').click();
    await expect(sent(page)).toHaveText(/It has the scope of an earlier notification/);
    await send(page, 'To everyone').click();
    await expect(unread(app, 4)).toBeVisible();
    await expect(row(app, 'The pipeline of Shop API failed')).toHaveCount(1);
  });

  test('a notification for another team does not arrive', async ({ page }) => {
    const app = await open(page);
    await expect(unread(app, 2)).toBeVisible();

    await send(page, 'To Team Web').click();
    await expect(sent(page)).toHaveText(
      'The catalog has 1 user for it: ada. ' +
        'You are not one of them, so your page has nothing new.',
    );

    // A broadcast has no recipients, and everyone gets it.
    await send(page, 'To everyone').click();
    await expect(sent(page)).toHaveText(/^A broadcast has no list of users, it is for everyone\./);
    await expect(unread(app, 3)).toBeVisible();
    await expect(row(app, 'Design review on Thursday')).toHaveCount(0);
  });

  test('a notification can be marked as read, and saved', async ({ page }) => {
    const app = await open(page);
    await expect(unread(app, 2)).toBeVisible();

    await row(app, 'Shop API has new documentation')
      .getByRole('button', { name: 'Mark selected as read' })
      .click();
    await expect(unread(app, 1)).toBeVisible();
    await row(app, 'Welcome to the portal')
      .getByRole('button', { name: 'Save selected for later' })
      .click();

    await view(page, app, 'Unread notifications', 'Read notifications');
    await expect(app.getByRole('heading', { name: 'Read notifications (1)' })).toBeVisible();
    await expect(row(app, 'Shop API has new documentation')).toBeVisible();

    await view(page, app, 'Read notifications', 'Saved');
    await expect(app.getByRole('heading', { name: 'Saved notifications (1)' })).toBeVisible();
    await expect(row(app, 'Welcome to the portal')).toBeVisible();
  });

  test('without the signals plugin, the page shows a notification when it opens', async ({
    page,
  }) => {
    let app = await open(page);
    await expect(unread(app, 2)).toBeVisible();

    await page.getByRole('checkbox', { name: 'The app has the signals plugin' }).uncheck();
    // The app starts again, with one plugin less.
    app = page.locator('[data-backstage-app="Notifications app"]');
    await expect(unread(app, 2)).toBeVisible();

    await send(page, 'To you').click();
    await expect(sent(page)).toHaveText(/No signal: the page shows it when you open it again\.$/);
    await expect(unread(app, 2)).toBeVisible();

    await navigate(app, 'Catalog');
    await navigate(app, 'Notifications');
    await expect(unread(app, 3)).toBeVisible();
  });

  test('the page of an own plugin follows the signals of its backend', async ({ page }) => {
    const app = await openApp(page, post, 'Signals app');
    const builds = app.getByRole('list', { name: 'Builds' }).getByRole('listitem');
    const published = page.locator('#signal-published');
    await expect(app.getByText('No build yet.')).toBeVisible();
    await expect(published).toHaveText('Nothing published yet.');

    await page.getByRole('button', { name: 'Build shop-api' }).click();
    await expect(builds).toHaveText(['shop-api: build 1 is running']);
    await expect(builds).toHaveText(['shop-api: build 1 passed']);
    await expect(published).toHaveText(
      'Published on the channel builds: {"component":"shop-api","build":1,"status":"passed"}. ' +
        'The page of the plugin listens on the channel.',
    );

    // The newest build is on top, and a component has one line.
    await page.getByRole('button', { name: 'Build invoice-worker' }).click();
    await expect(builds).toHaveText(['invoice-worker: build 1 failed', 'shop-api: build 1 passed']);
    await page.getByRole('button', { name: 'Build shop-api' }).click();
    await expect(builds).toHaveText(['shop-api: build 2 passed', 'invoice-worker: build 1 failed']);
  });

  test('a signal that nobody hears is gone', async ({ page }) => {
    const app = await openApp(page, post, 'Signals app');
    await expect(app.getByText('No build yet.')).toBeVisible();

    await navigate(app, 'Catalog');
    await page.getByRole('button', { name: 'Build shop-api' }).click();
    await expect(page.locator('#signal-published')).toHaveText(
      /"status":"passed"}\. No page listens on the channel\. Nobody will ever see this signal\.$/,
    );

    await navigate(app, 'Builds');
    await expect(app.getByText('No build yet.')).toBeVisible();
  });
});

test.describe('notifications from templates', () => {
  const open = (page: Page) =>
    openApp(page, 'template-notifications', 'Template notifications app');

  /** The lines of the log of a task. */
  const log = (app: Locator) => app.getByText(/^\d{4}-\d{2}-\d{2}T\S+ /);
  /** The notifications that the template has sent, in the panel above the app. */
  const sent = (page: Page) =>
    page.getByRole('list', { name: /^Notifications that the template/ }).getByRole('listitem');
  const unread = (app: Locator, count: number) =>
    app.getByRole('heading', { name: `Unread notifications (${count})` });
  const row = (app: Locator, title: string) => app.getByRole('row').filter({ hasText: title });

  /** Fills in the form of the template of the post, and creates the service. */
  async function create(
    page: Page,
    app: Locator,
    name: string,
    options: { owner?: string; announce?: boolean } = {},
  ) {
    await navigate(app, 'Create');
    await app.getByRole('button', { name: 'Choose' }).click();
    await app.getByLabel('Name').fill(name);
    if (options.owner) {
      await app.getByLabel('Owner').click();
      await page.getByRole('option', { name: options.owner }).click();
    }
    if (options.announce) {
      await app.getByText('Tell everyone').click();
    }
    await app.getByRole('button', { name: 'Review' }).click();
    await app.getByRole('button', { name: 'Create' }).click();
    await expect(app.getByRole('button', { name: 'Start Over' })).toBeVisible();
  }

  test('a step of the template tells the team of the new service', async ({ page }) => {
    const app = await open(page);
    await expect(page.locator('#deliveries')).toHaveText(
      'Notifications that the template has sent: 0',
    );

    await create(page, app, 'orders-export');
    await expect(log(app).filter({ hasText: 'Sending notification to' })).toHaveText([
      /info: Sending notification to entity$/,
    ]);
    await expect(log(app).filter({ hasText: 'Skipping step Tell everyone' })).toHaveCount(1);
    await expect(sent(page)).toHaveText([
      'The service orders-export is ready For group:default/team-backend: grace, linus, you. ' +
        'It is on your page.',
    ]);

    // The origin is the scaffolder, whatever template sent the notification.
    await navigate(app, 'Notifications');
    await expect(unread(app, 1)).toBeVisible();
    await expect(row(app, 'The service orders-export is ready')).toContainText(
      'It has a repository and an entry in the catalog.plugin:scaffolder•new-services',
    );

    // The link of the notification is the component that the task has registered.
    await app.getByRole('link', { name: 'The service orders-export is ready' }).click();
    await expect(entityTitle(app)).toHaveText('orders-export');
  });

  test('another team gets its notification, and a broadcast is for everyone', async ({ page }) => {
    const app = await open(page);

    await create(page, app, 'shop-banner', { owner: 'team-web', announce: true });
    await expect(log(app).filter({ hasText: 'Sending notification to' })).toHaveText([
      /Sending notification to entity$/,
      /Sending notification to broadcast$/,
    ]);
    await expect(sent(page)).toHaveText([
      'The service shop-banner is ready For group:default/team-web: ada. ' +
        'You are not one of them, your page has nothing new.',
      'There is a new service, shop-banner A broadcast, for everyone. It is on your page.',
    ]);

    await navigate(app, 'Notifications');
    await expect(unread(app, 1)).toBeVisible();
    await expect(row(app, 'There is a new service, shop-banner')).toContainText(
      'It belongs to team-web.',
    );
    await expect(row(app, 'The service shop-banner is ready')).toHaveCount(0);
  });

  test('an optional step that fails does not fail the task, another one does', async ({ page }) => {
    const app = await open(page);
    await page.getByRole('checkbox', { name: 'The notifications backend is up' }).uncheck();
    const errors = log(app).filter({ hasText: 'error: Failed to send notification' });

    await create(page, app, 'orders-export');
    await expect(errors).toHaveCount(1);
    await expect(log(app).filter({ hasText: 'Finished step Tell the owners' })).toHaveCount(1);
    await expect(app.getByRole('link', { name: 'Open in the catalog' })).toBeVisible();

    // The step for everyone has no `optional`: the task fails, after it made the component.
    await create(page, app, 'orders-import', { announce: true });
    await expect(log(app).filter({ hasText: 'Beginning step Tell everyone' })).toHaveCount(1);
    await expect(log(app).filter({ hasText: 'Finished step Tell everyone' })).toHaveCount(0);
    await expect(app.getByRole('link', { name: 'Open in the catalog' })).toHaveCount(0);
    await navigate(app, 'Catalog');
    await expect(app.getByRole('link', { name: 'orders-import' })).toBeVisible();

    await expect(page.locator('#deliveries')).toHaveText(
      'Notifications that the template has sent: 0',
    );
    await navigate(app, 'Notifications');
    await expect(unread(app, 0)).toBeVisible();
  });
});

test.describe('TechDocs', () => {
  const post = 'techdocs';
  const open = async (page: Page, title = 'Docs app') => {
    const app = await openApp(page, post, title);
    await expect(heading(app)).toHaveText('Shop API');
    return app;
  };

  /** The first heading of the page of the documentation that the reader shows. */
  const heading = (app: Locator) => app.locator('article h1');
  /** The navigation of the documentation, from its `mkdocs.yml`. */
  const pages = (app: Locator) => app.locator('.md-nav__link');

  test('the reader shows the pages that are built from the Markdown files', async ({ page }) => {
    const app = await open(page);

    // The titles of the navigation in `mkdocs.yml`, not the headings of the files.
    await expect(pages(app)).toHaveText(['Home', 'Deployments', 'Runbook']);
    await expect(app.locator('article h2')).toHaveText(['Getting started', 'Where to go next']);
    await expect(app.locator('article code').first()).toHaveText('make dev');
    // The reader says which entity the documentation belongs to.
    await expect(app.getByRole('link', { name: 'Team Backend' })).toBeVisible();
  });

  test('links to Markdown files lead to pages, and to their headings', async ({ page }) => {
    const app = await open(page);

    await app.locator('article').getByRole('link', { name: 'Deployments' }).click();
    await expect(heading(app)).toHaveText('Deployments');
    await expect(app.locator('article pre')).toContainText('git tag v1.42.0');
    await expect(app.locator('article th')).toHaveText(['Environment', 'Starts with', 'Takes']);

    // `runbook.md#the-api-answers-with-500` in the file.
    const link = app.locator('article').getByRole('link', { name: 'runbook' });
    await expect(link).toHaveAttribute(
      'href',
      /\/docs\/default\/component\/shop-api\/runbook\/#the-api-answers-with-500$/,
    );
    await link.click();
    await expect(heading(app)).toHaveText('Runbook');
    await expect(app.locator('#the-api-answers-with-500')).toBeVisible();
  });

  test('the search of the reader finds a section of the documentation', async ({ page }) => {
    const app = await open(page);

    await app.getByPlaceholder('Search docs').fill('rollback');
    const result = page.getByRole('option', { name: /^Rollbacks/ });
    await expect(result).toContainText('Deploy the previous tag again.');
    await result.click();
    await expect(heading(app)).toHaveText('Deployments');
  });

  test('the documentation is in the list, and on the page of its entity', async ({ page }) => {
    const app = await open(page);

    await navigate(app, 'Docs');
    await expect(app.getByRole('heading', { name: 'All (1)' })).toBeVisible();
    await app.getByRole('link', { name: 'Shop API' }).first().click();
    await expect(heading(app)).toHaveText('Shop API');

    await navigate(app, 'Catalog');
    await app.getByRole('link', { name: 'Shop API' }).first().click();
    await expect(entityTitle(app)).toHaveText('Shop API');
    await app.getByRole('link', { name: 'TechDocs', exact: true }).click();
    await expect(heading(app)).toHaveText('Shop API');
    await expect(pages(app)).toHaveText(['Home', 'Deployments', 'Runbook']);

    // A component without the annotation has the tab, and a message in it.
    await navigate(app, 'Catalog');
    await app.getByRole('link', { name: 'Shop frontend' }).first().click();
    await app.getByRole('link', { name: 'TechDocs', exact: true }).click();
    await expect(app.getByText('Missing Annotation')).toBeVisible();
    await expect(app.getByText('backstage.io/techdocs-ref').first()).toBeVisible();
  });

  test.describe('the files to change', () => {
    const build = (page: Page) => page.getByRole('button', { name: 'Build the documentation' });
    const built = (page: Page) => page.locator('#docs-build');
    const warnings = (page: Page) =>
      page.getByRole('list', { name: 'Warnings of the build' }).getByRole('listitem');

    /** Opens a file of the repository in the editor, and replaces its text. */
    async function write(page: Page, file: string, text: string) {
      await page.getByRole('tab', { name: file }).click();
      await page.getByRole('textbox', { name: `The text of ${file}` }).fill(text);
    }

    test('a build shows the changed files in the reader', async ({ page }) => {
      const app = await open(page, 'Docs editor app');
      await expect(built(page)).toHaveText('Build 1 has 3 pages: index.md, deploy.md, runbook.md.');

      await write(page, 'docs/index.md', '# Hello docs\n\nSee [the runbook](runbook.md).\n');
      await write(
        page,
        'mkdocs.yml',
        'site_name: Shop handbook\nnav:\n  - Start: index.md\n  - Help: runbook.md\n  - Ship: deploy.md\n',
      );
      // Nothing changes before the build.
      await expect(heading(app)).toHaveText('Shop API');
      await build(page).click();

      await expect(built(page)).toHaveText('Build 2 has 3 pages: index.md, runbook.md, deploy.md.');
      await expect(heading(app)).toHaveText('Hello docs');
      await expect(pages(app)).toHaveText(['Start', 'Help', 'Ship']);
      // The name of the documentation is the title of the reader.
      await expect(app.getByText('Shop handbook')).toBeVisible();
      await expect(warnings(page)).toHaveCount(0);

      await app.locator('article').getByRole('link', { name: 'the runbook' }).click();
      await expect(heading(app)).toHaveText('Runbook');
    });

    test('the build warns about a navigation that does not fit to the files', async ({ page }) => {
      const app = await open(page, 'Docs editor app');

      await write(
        page,
        'mkdocs.yml',
        'site_name: Shop API\nnav:\n  - Home: index.md\n  - Deployments: deploy.md\n',
      );
      // A file without text is deleted.
      await write(page, 'docs/deploy.md', '');
      await build(page).click();

      await expect(built(page)).toHaveText('Build 2 has 2 pages: index.md, runbook.md.');
      await expect(warnings(page)).toHaveText([
        'The navigation has deploy.md, and the directory docs has no such file.',
        'runbook.md is not in the navigation. Its page is built, and the navigation has no link to it.',
      ]);
      await expect(pages(app)).toHaveText(['Home']);

      // The page without a link is there: the text of the first page links to it.
      await app.locator('article').getByRole('link', { name: 'Runbook' }).click();
      await expect(heading(app)).toHaveText('Runbook');
    });

    test('a build that fails keeps the pages of the build before', async ({ page }) => {
      const app = await open(page, 'Docs editor app');

      await write(page, 'docs/index.md', '# Never built\n');
      await write(page, 'mkdocs.yml', 'site_name: [');
      await build(page).click();

      await expect(page.getByRole('alert').filter({ hasText: 'The build failed' })).toHaveText(
        /^The build failed, the reader shows the build before it\. mkdocs\.yml is not YAML: /,
      );
      await expect(built(page)).toHaveText(/^Build 1 has 3 pages/);
      await expect(heading(app)).toHaveText('Shop API');

      await write(page, 'mkdocs.yml', 'nav: []');
      await build(page).click();
      await expect(page.getByRole('alert').filter({ hasText: 'The build failed' })).toHaveText(
        /mkdocs\.yml needs a `site_name`\.$/,
      );
    });
  });
});

test.describe('sign-in and identity', () => {
  const title = 'Sign-in app with a catalog';

  /** The app has no navigation before somebody signs in. */
  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/sign-in-and-identity/');
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(app.getByRole('heading', { name: 'Sign in with Example ID' })).toBeVisible();
    return app;
  }

  const account = (app: Locator, name: string) =>
    app
      .getByRole('group', { name: 'Accounts' })
      .getByRole('button', { name: new RegExp(`^${name},`) });
  const resolver = (page: Page, name: string) =>
    page
      .getByRole('group', { name: 'Sign-in resolvers of the auth backend' })
      .getByRole('button', { name, exact: true });
  const session = (page: Page) => page.locator('#session');
  const owned = (app: Locator, count: number) =>
    app.getByRole('heading', { name: `Owned Components (${count})` }).first();

  test('the app has only a sign-in page before a sign-in', async ({ page }) => {
    const app = await open(page);

    await expect(nav(app)).toHaveCount(0);
    await expect(app.getByRole('group', { name: 'Accounts' }).getByRole('button')).toHaveText([
      'Ada, ada@example.com',
      'Grace, grace@example.com',
      'Linus, linus@contractor.example',
      'A stranger, grace@elsewhere.example',
    ]);
    await expect(session(page)).toContainText('Nobody is signed in.');
    await expect(page.getByText('- resolver: emailMatchingUserEntityProfileEmail')).toBeVisible();
  });

  test('a user of the catalog signs in, and owns what the team owns', async ({ page }) => {
    const app = await open(page);

    await account(app, 'Grace').click();
    await expect(owned(app, 2)).toBeVisible();
    await expect(app.getByRole('link', { name: 'Shop API' })).toBeVisible();
    await expect(session(page).locator('dd')).toHaveText([
      'Grace, grace@example.com',
      'user:default/grace',
      'user:default/grace, group:default/team-backend',
      'emailMatchingUserEntityProfileEmail',
    ]);

    // A sign-out leads back to the sign-in page. Another user owns other things.
    await session(page).getByRole('button', { name: 'Sign out' }).click();
    await expect(session(page)).toContainText('Nobody is signed in.');
    await account(app, 'Ada').click();
    await expect(owned(app, 1)).toBeVisible();
    await expect(app.getByRole('link', { name: 'Shop frontend' })).toBeVisible();
    await expect(session(page).locator('dd').nth(2)).toHaveText(
      'user:default/ada, group:default/team-web',
    );
  });

  test('a sign-in fails when the resolver finds no user', async ({ page }) => {
    const app = await open(page);

    await account(app, 'Linus').click();
    await expect(app.getByRole('alert')).toHaveText(
      'Login failed; caused by Error: Failed to sign-in, unable to resolve user identity. ' +
        'Please verify that your catalog contains the expected User entities that would match ' +
        'your configured sign-in resolver.',
    );
    await expect(session(page)).toContainText('Nobody is signed in.');

    // By the name, the catalog has him.
    await resolver(page, 'By name').click();
    await account(app, 'Linus').click();
    await expect(owned(app, 2)).toBeVisible();
    await expect(session(page).locator('dd').nth(1)).toHaveText('user:default/linus');
    await expect(session(page).locator('dd').nth(3)).toHaveText(
      'emailLocalPartMatchingUserEntityName',
    );
  });

  test('the resolver by name takes any domain, unless the config has a list', async ({ page }) => {
    const app = await open(page);

    await resolver(page, 'By name').click();
    await account(app, 'A stranger').click();
    // The stranger is Grace now.
    await expect(owned(app, 2)).toBeVisible();
    await expect(session(page).locator('dd')).toHaveText([
      'A stranger, grace@elsewhere.example',
      'user:default/grace',
      'user:default/grace, group:default/team-backend',
      'emailLocalPartMatchingUserEntityName',
    ]);

    await resolver(page, 'By name, two domains').click();
    await expect(page.getByText('allowedDomains:')).toBeVisible();
    await account(app, 'A stranger').click();
    await expect(app.getByRole('alert')).toHaveText(
      'Login failed; caused by Error: Sign-in user email is not from an allowed domain',
    );
    // The contractor has one of the two domains.
    await account(app, 'Linus').click();
    await expect(owned(app, 2)).toBeVisible();
  });

  test('a person without a user in the catalog can get in, and owns nothing', async ({ page }) => {
    const app = await open(page);

    await resolver(page, 'Everyone').click();
    await expect(page.getByText('dangerouslyAllowSignInWithoutUserInCatalog: true')).toBeVisible();
    await account(app, 'A stranger').click();

    // Nothing is owned, the catalog shows all components.
    await expect(app.getByRole('heading', { name: 'All Components (3)' }).first()).toBeVisible();
    await expect(session(page).locator('dd')).toHaveText([
      'A stranger, grace@elsewhere.example',
      'user:default/grace@elsewhere.example, and the catalog has no such user',
      'user:default/grace@elsewhere.example',
      'emailMatchingUserEntityProfileEmail',
    ]);
  });
});

test.describe('permissions for users', () => {
  const title = 'Portal with permissions';

  /** The app has no navigation before somebody signs in. */
  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/permissions-for-users/');
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(app.getByRole('heading', { name: 'Sign in with Example ID' })).toBeVisible();
    return app;
  }

  async function signIn(app: Locator, name: string) {
    await app
      .getByRole('group', { name: 'Accounts' })
      .getByRole('button', { name: new RegExp(`^${name},`) })
      .click();
    await expect(nav(app)).toBeVisible();
  }

  async function policy(page: Page, app: Locator, name: string) {
    await page
      .getByRole('group', { name: 'Policy of the permission backend' })
      .getByRole('button', { name, exact: true })
      .click();
    await expect(app.getByRole('heading', { name: 'Sign in with Example ID' })).toBeVisible();
  }

  const decisions = (page: Page) =>
    page.getByRole('list', { name: 'Decisions of the policy' }).getByRole('listitem');
  const components = (app: Locator, count: number) =>
    app.getByRole('heading', { name: `All Components (${count})` }).first();
  const unregister = (page: Page) => page.getByRole('menuitem', { name: 'Unregister entity' });
  const createLinks = (app: Locator) => app.getByRole('link', { name: 'Create', exact: true });

  async function openMenuOf(app: Locator, component: string) {
    await app.getByRole('link', { name: component }).first().click();
    await expect(entityTitle(app)).toHaveText(component);
    await app.getByRole('button', { name: 'More actions' }).click();
  }

  test('nobody asked the policy before a sign-in', async ({ page }) => {
    await open(page);

    await expect(page.locator('#decisions').getByRole('status')).toHaveText(
      'Nobody is signed in, so nobody asked.',
    );
  });

  test('with the policy of a new app, a user unregisters the component of another team', async ({
    page,
  }) => {
    const app = await open(page);
    await signIn(app, 'Ada');
    await expect(components(app, 3)).toBeVisible();
    await expect(page.locator('#decisions')).toContainText('For user:default/ada:');
    await expect(decisions(page)).toHaveText([
      'catalog.entity.create: allowed',
      'catalog.entity.read: allowed',
    ]);

    await openMenuOf(app, 'Shop API');
    await expect(unregister(page)).toBeEnabled();
    await unregister(page).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Delete Entity' }).click();

    await expect(components(app, 2)).toBeVisible();
    await expect(app.getByRole('link', { name: 'Shop API' })).toHaveCount(0);
    await expect(decisions(page)).toContainText([
      'catalog.entity.delete for component:default/shop-api: allowed',
    ]);

    // The entity is back for the next session.
    await page.getByRole('button', { name: 'Sign out' }).click();
    await signIn(app, 'Ada');
    await expect(components(app, 3)).toBeVisible();
  });

  test('only the owners of an entity unregister it', async ({ page }) => {
    const app = await open(page);
    await policy(page, app, 'Owners change');
    await signIn(app, 'Ada');

    await openMenuOf(app, 'Shop API');
    await expect(unregister(page)).toBeDisabled();
    await expect(decisions(page)).toContainText([
      'catalog.entity.delete for component:default/shop-api: denied',
    ]);
    await page.keyboard.press('Escape');

    await navigate(app, 'Catalog');
    await openMenuOf(app, 'Shop frontend');
    await expect(unregister(page)).toBeEnabled();
    await expect(decisions(page)).toContainText([
      'catalog.entity.delete for component:default/shop-frontend: allowed',
    ]);
  });

  test('a user sees only the components of the own team', async ({ page }) => {
    const app = await open(page);
    await policy(page, app, 'Owners see');
    await signIn(app, 'Ada');

    await expect(components(app, 1)).toBeVisible();
    await expect(app.getByRole('link', { name: 'Shop frontend' })).toBeVisible();
    await expect(decisions(page)).toContainText([
      'catalog.entity.read: allowed with a condition, when the kind is one of Group, User, ' +
        'System, Template or the owner is one of user:default/ada, group:default/team-web',
    ]);

    // Systems are for everybody. This one points to entities that Ada may not read.
    await app.getByRole('link', { name: 'Shop', exact: true }).first().click();
    await expect(entityTitle(app)).toHaveText('Shop');
    await expect(app.getByText('Entities not found are: component:default/shop-api')).toBeVisible();

    await page.getByRole('button', { name: 'Sign out' }).click();
    await signIn(app, 'Grace');
    await expect(components(app, 2)).toBeVisible();
    await expect(app.getByRole('link', { name: 'Shop frontend' })).toHaveCount(0);
  });

  test('only one team creates', async ({ page }) => {
    const app = await open(page);
    await policy(page, app, 'One team creates');
    await signIn(app, 'Ada');

    await expect(components(app, 3)).toBeVisible();
    // Without the permission, the catalog has no button that leads to the templates. The
    // one link that is left is the one of the navigation.
    await expect(createLinks(app)).toHaveCount(1);
    await navigate(app, 'Create');
    await expect(app.getByText('New service')).toBeVisible();
    await expect(app.getByRole('button', { name: 'Choose' })).toHaveCount(0);
    await expect(decisions(page)).toHaveText([
      'catalog.entity.create: denied',
      'catalog.entity.read: allowed',
      'scaffolder.task.create: denied',
    ]);

    await page.getByRole('button', { name: 'Sign out' }).click();
    await signIn(app, 'Linus');
    await expect(components(app, 3)).toBeVisible();
    await expect(createLinks(app)).toHaveCount(2);
    await navigate(app, 'Create');
    await expect(app.getByRole('button', { name: 'Choose' })).toBeVisible();
    await expect(decisions(page)).toContainText(['scaffolder.task.create: allowed']);
  });
});

test.describe('the app-config.yaml', () => {
  const name = 'Configured portal';

  async function open(page: Page): Promise<Locator> {
    await page.goto('/blog/app-config/');
    const app = page.locator(`[data-backstage-app="${name}"]`);
    await expect(nav(app)).toBeVisible();
    return app;
  }

  const file = (page: Page, tab: string) => page.getByRole('tab', { name: tab, exact: true });
  const editor = (page: Page) => page.getByRole('textbox', { name: /^The text of / });
  const started = (page: Page) => page.locator('#config-start');
  const locations = (page: Page) =>
    page.getByRole('list', { name: 'Locations of the catalog' }).getByRole('listitem');
  const forBrowser = (page: Page) => page.getByLabel('Config of the app in the browser');
  const forBackend = (page: Page) => page.getByLabel('Config that stays in the backend');
  const components = (app: Locator, count: number) =>
    app.getByRole('heading', { name: `All Components (${count})` }).first();
  /** A filter of the catalog page that is a field with choices. */
  const filter = (app: Locator, label: string) => app.getByRole('textbox', { name: label });

  /** Changes the text of the open file, and starts the portal with it. */
  async function change(page: Page, from: string | RegExp, to: string) {
    const text = await editor(page).inputValue();
    expect(text).toMatch(from);
    await editor(page).fill(text.replace(from, to));
    await page.getByRole('button', { name: 'Start the portal' }).click();
  }

  test('the portal starts with the config of the first file', async ({ page }) => {
    const app = await open(page);

    await expect(started(page)).toHaveText('Start 1 read app-config.yaml.');
    await expect(app.getByText('Developer Portal', { exact: true })).toBeVisible();
    await expect(app.getByRole('heading', { name: 'Example Corp Catalog' })).toBeVisible();
    await expect(components(app, 2)).toBeVisible();
    await expect(locations(page)).toHaveText([
      './catalog/shop.yaml: 2 entities.',
      './catalog/shop-api.yaml: 2 entities.',
      './catalog/shop-frontend.yaml: 1 entity.',
      './catalog/org.yaml: 5 entities.',
    ]);
    // The config turns the filter for tags off.
    await expect(filter(app, 'Lifecycle')).toBeVisible();
    await expect(filter(app, 'Tags')).toHaveCount(0);
  });

  test('the browser gets only the values that a schema allows', async ({ page }) => {
    await open(page);

    await expect(forBrowser(page)).toContainText('title: Developer Portal');
    await expect(forBrowser(page)).toContainText('baseUrl: http://localhost:7007');
    await expect(forBrowser(page)).toContainText('- host: github.com');
    await expect(forBrowser(page)).not.toContainText('token');
    await expect(forBrowser(page)).not.toContainText('database');
    await expect(forBrowser(page)).not.toContainText('locations');

    await expect(forBackend(page)).toContainText('- token: <secret>');
    await expect(forBackend(page)).toContainText('client: better-sqlite3');
    await expect(forBackend(page)).toContainText('target: ./catalog/shop.yaml');
    await expect(forBackend(page)).not.toContainText('ghp_');
    await expect(forBackend(page)).not.toContainText('title');
  });

  test('a change of the file is there after the next start', async ({ page }) => {
    const app = await open(page);

    await change(page, 'name: Example Corp', 'name: Acme');
    await expect(started(page)).toHaveText('Start 2 read app-config.yaml.');
    await expect(app.getByRole('heading', { name: 'Acme Catalog' })).toBeVisible();

    // One more location, and one more extension that is off.
    await change(
      page,
      '      target: ./catalog/shop-frontend.yaml',
      '      target: ./catalog/shop-frontend.yaml\n' +
        '    - type: file\n      target: ./catalog/invoice-worker.yaml',
    );
    await expect(components(app, 3)).toBeVisible();
    await expect(locations(page)).toContainText(['./catalog/invoice-worker.yaml: 1 entity.']);

    await change(
      page,
      '    - catalog-filter:catalog/tag: false',
      '    - catalog-filter:catalog/tag: false\n    - catalog-filter:catalog/lifecycle: false',
    );
    await expect(started(page)).toHaveText('Start 4 read app-config.yaml.');
    await expect(components(app, 3)).toBeVisible();
    await expect(filter(app, 'Lifecycle')).toHaveCount(0);
  });

  test('the catalog takes only the kinds that a rule allows', async ({ page }) => {
    const app = await open(page);

    await change(page, /\n      rules:\n        - allow: \[User, Group\]/, '');
    await expect(locations(page)).toContainText([
      './catalog/org.yaml: 0 entities. No rule allows the kind Group, User from this location.',
    ]);
    // The owner of a component is a link to an entity that the catalog does not have.
    await expect(components(app, 2)).toBeVisible();
    await app.getByRole('link', { name: 'team-backend' }).first().click();
    await expect(app.getByText('There is no group with the requested kind')).toBeVisible();
  });

  test('a second file wins where it has a value, and a variable can be missing', async ({
    page,
  }) => {
    const app = await open(page);

    await page.getByRole('checkbox', { name: 'Start with app-config.production.yaml too' }).check();
    await page.getByRole('button', { name: 'Start the portal' }).click();

    await expect(started(page)).toHaveText(
      'Start 2 read app-config.yaml, then app-config.production.yaml.',
    );
    await expect(app.getByText('Portal of Example Corp', { exact: true })).toBeVisible();
    // The organization is from the first file.
    await expect(app.getByRole('heading', { name: 'Example Corp Catalog' })).toBeVisible();
    await expect(forBrowser(page)).toContainText('baseUrl: https://portal.example.com');
    await expect(forBackend(page)).toContainText('client: pg');
    await expect(forBackend(page)).toContainText('host: <secret>');
    const missing = page.getByRole('list', { name: 'Values without a variable' });
    await expect(missing.getByRole('listitem')).toHaveText([
      'backend.database.connection.password of app-config.production.yaml has no value: ' +
        'the variable POSTGRES_PASSWORD is not set.',
    ]);
    await expect(forBackend(page)).not.toContainText('password');

    // The environment has the variable after one more line.
    await file(page, 'Environment').click();
    await change(page, /$/, 'POSTGRES_PASSWORD=something\n');
    await expect(started(page)).toHaveText(
      'Start 3 read app-config.yaml, then app-config.production.yaml.',
    );
    await expect(missing).toHaveCount(0);
    await expect(forBackend(page)).toContainText('password: <secret>');
    await expect(forBackend(page)).not.toContainText('something');
  });

  test('a file that is not YAML does not start a portal', async ({ page }) => {
    const app = await open(page);

    await change(page, 'title: Developer Portal', 'title: "Developer Portal');
    await expect(page.getByRole('alert')).toContainText(
      'The portal did not start, this is still the one from before. app-config.yaml is not YAML:',
    );
    await expect(started(page)).toHaveText('Start 1 read app-config.yaml.');
    await expect(app.getByRole('heading', { name: 'Example Corp Catalog' })).toBeVisible();

    await change(page, 'title: "Developer Portal', 'title: Fixed Portal');
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(app.getByText('Fixed Portal', { exact: true })).toBeVisible();
  });
});

test.describe('feature flags', () => {
  const title = 'Portal with feature flags';
  const open = (page: Page) => openApp(page, 'feature-flags', title);

  const releases = (app: Locator) =>
    app.getByRole('list', { name: 'Releases' }).getByRole('listitem');
  const stored = (page: Page) => page.getByRole('status', { name: 'Stored feature flags' });
  const flag = (app: Locator, name: string) =>
    app.getByRole('button', { name: new RegExp(`^${name}`) });
  const reload = (page: Page) => page.getByRole('button', { name: 'Reload the portal' });

  /** The tab with the flags, in the settings of the user. */
  async function openFlags(app: Locator) {
    await nav(app).getByRole('link', { name: 'Settings' }).click();
    await app.getByRole('tab', { name: 'Feature Flags' }).click();
    await expect(
      app.getByText('Please refresh the page when toggling feature flags'),
    ).toBeVisible();
  }

  const short = ['Shop 4.2 on Monday', 'Invoices 1.9 on Wednesday', 'Shop 4.3 on Friday'];
  const detailed = [
    'Shop 4.2 on Monday, by Ada Lovelace, with 12 changes',
    'Invoices 1.9 on Wednesday, by Grace Hopper, with 3 changes',
    'Shop 4.3 on Friday, by Ada Lovelace, with 7 changes',
  ];

  test('the portal starts without flags', async ({ page }) => {
    const app = await open(page);

    await expect(nav(app).getByRole('link')).toHaveText(['Catalog', 'Releases', 'Settings']);
    await expect(releases(app)).toHaveText(short);
    await expect(stored(page)).toHaveText('nothing');
  });

  test('the settings list the flags of the plugin with their descriptions', async ({ page }) => {
    const app = await open(page);
    await openFlags(app);

    await expect(flag(app, 'release-details')).toContainText(
      'Shows who made a release, and how large it is',
    );
    await expect(flag(app, 'release-calendar')).toContainText(
      'Adds a page with the releases of the week',
    );
    await expect(flag(app, 'release-details').getByRole('checkbox')).not.toBeChecked();
  });

  test('a flag that a component asks for works without a reload', async ({ page }) => {
    const app = await open(page);
    await openFlags(app);
    await flag(app, 'release-details').click();

    await expect(stored(page)).toHaveText('{"release-details":1}');
    await nav(app).getByRole('link', { name: 'Releases' }).click();
    await expect(releases(app)).toHaveText(detailed);
  });

  test('a flag that the app builds itself with needs a reload', async ({ page }) => {
    const app = await open(page);
    await openFlags(app);
    await flag(app, 'release-calendar').click();
    await expect(stored(page)).toHaveText('{"release-calendar":1}');

    // The flag is on, and the app has no page for it.
    await expect(nav(app).getByRole('link')).toHaveText(['Catalog', 'Releases', 'Settings']);

    await reload(page).click();
    await expect(nav(app).getByRole('link')).toHaveText([
      'Catalog',
      'Releases',
      'Release calendar',
      'Settings',
    ]);
    await nav(app).getByRole('link', { name: 'Release calendar' }).click();
    await expect(
      app.getByRole('list', { name: 'Days of the week' }).getByRole('listitem'),
    ).toHaveText([
      'Monday: Shop 4.2',
      'Tuesday: no release',
      'Wednesday: Invoices 1.9',
      'Thursday: no release',
      'Friday: Shop 4.3',
    ]);
    // The other flag is still off.
    await nav(app).getByRole('link', { name: 'Releases' }).click();
    await expect(releases(app)).toHaveText(short);
  });

  test('the flags are in the browser: they survive a reload of the post', async ({ page }) => {
    const app = await open(page);
    await openFlags(app);
    await flag(app, 'release-details').click();
    await flag(app, 'release-calendar').click();
    await expect(stored(page)).toHaveText('{"release-details":1,"release-calendar":1}');

    await page.reload();
    await expect(nav(app).getByRole('link', { name: 'Release calendar' })).toBeVisible();
    await expect(releases(app)).toHaveText(detailed);
    await openFlags(app);
    await expect(flag(app, 'release-details').getByRole('checkbox')).toBeChecked();
    await expect(flag(app, 'release-calendar').getByRole('checkbox')).toBeChecked();
  });

  test('another browser has no flags, and keeps the flags of other posts', async ({ page }) => {
    // A flag of another post of this blog, in the same place.
    await page.addInitScript(() =>
      window.localStorage.setItem('featureFlags', JSON.stringify({ 'reports-charts': 1 })),
    );
    const app = await open(page);
    await expect(stored(page)).toHaveText('{"reports-charts":1}');
    await openFlags(app);
    await flag(app, 'release-details').click();
    await flag(app, 'release-calendar').click();
    await reload(page).click();
    await expect(nav(app).getByRole('link', { name: 'Release calendar' })).toBeVisible();

    await page.getByRole('button', { name: 'Open the portal in another browser' }).click();
    await expect(nav(app).getByRole('link')).toHaveText(['Catalog', 'Releases', 'Settings']);
    await expect(releases(app)).toHaveText(short);
    await expect(stored(page)).toHaveText('{"reports-charts":1}');
  });

  test('the general settings work in the portal', async ({ page }) => {
    const app = await open(page);
    await nav(app).getByRole('link', { name: 'Settings' }).click();

    await expect(app.getByText('guest@example.com')).toBeVisible();
    await expect(app.getByRole('tab')).toHaveText([
      'General',
      'Authentication Providers',
      'Feature Flags',
    ]);
  });
});

test.describe('API docs', () => {
  const title = 'Portal with API docs';
  const open = (page: Page) => openApp(page, 'api-docs', title);

  /** A button above the portal starts it again at another place. */
  async function startAt(page: Page, name: string): Promise<Locator> {
    await page
      .getByRole('group', { name: 'Where the portal starts' })
      .getByRole('button', { name })
      .click();
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(nav(app)).toBeVisible();
    return app;
  }

  const card = (app: Locator, name: string) =>
    app.locator('article, .MuiCard-root, [class*="MuiPaper"]').filter({
      has: app.page().getByRole('heading', { name, exact: true }),
    });

  test('the page of the plugin lists the APIs of the catalog', async ({ page }) => {
    const app = await open(page);

    await expect(nav(app).getByRole('link')).toHaveText(['Catalog', 'APIs']);
    await expect(app.getByText('All APIS (2)')).toBeVisible();
    const rows = app.getByRole('row');
    await expect(rows.filter({ hasText: 'Orders API' })).toContainText('openapi');
    await expect(rows.filter({ hasText: 'Orders API' })).toContainText('Team Backend');
    await expect(rows.filter({ hasText: 'Payments API' })).toContainText('grpc');
    await expect(rows.filter({ hasText: 'Payments API' })).toContainText('experimental');
  });

  test('the list leads to the page of an API', async ({ page }) => {
    const app = await open(page);
    await app.getByRole('link', { name: 'Orders API' }).click();

    await expect(app.getByRole('heading', { name: 'Orders API', level: 2 }).first()).toBeVisible();
    await expect(app.getByText('POST', { exact: true })).toBeVisible();
  });

  test('an OpenAPI definition is shown with its paths and schemas', async ({ page }) => {
    await open(page);
    const app = await startAt(page, 'A REST API');

    await expect(app.getByText('OAS 3.0')).toBeVisible();
    await expect(app.getByText('Create an order', { exact: true })).toBeVisible();
    await expect(app.getByText('Read an order', { exact: true })).toBeVisible();
    await expect(app.getByText('NewOrder', { exact: true })).toBeVisible();

    // A path opens with its request and its answers.
    await app
      .getByRole('button', { name: /post.*\/orders/i })
      .first()
      .click();
    await expect(app.getByText('The order was created.')).toBeVisible();
  });

  test('the raw tab has the text of the definition', async ({ page }) => {
    await open(page);
    const app = await startAt(page, 'A REST API');
    await app.getByRole('tab', { name: 'Raw' }).click();

    await expect(app.getByText('operationId: createOrder')).toBeVisible();
  });

  test('a gRPC definition is shown as text', async ({ page }) => {
    await open(page);
    const app = await startAt(page, 'A gRPC API');

    await expect(app.getByRole('tab')).toHaveText(['gRPC', 'Raw']);
    await expect(app.getByText('rpc Charge (ChargeRequest) returns (ChargeReply);')).toBeVisible();
  });

  test('a service has the APIs that it provides and consumes', async ({ page }) => {
    await open(page);
    const app = await startAt(page, 'A service');

    await expect(app.getByText('Provided APIs')).toBeVisible();
    await expect(app.getByText('Consumed APIs')).toBeVisible();
    await expect(app.getByRole('row').filter({ hasText: 'Orders API' })).toContainText('OpenAPI');
    await expect(app.getByRole('row').filter({ hasText: 'Payments API' })).toContainText('gRPC');
  });

  test('the overview of an API has its providers and consumers', async ({ page }) => {
    await open(page);
    const app = await startAt(page, 'A REST API');
    await app.getByText('Overview', { exact: true }).first().click();

    await expect(app.getByText('Consumers')).toBeVisible();
    await expect(app.getByText('Providers')).toBeVisible();
    await expect(app.getByRole('row').filter({ hasText: 'Shop frontend' })).toContainText(
      'website',
    );
    await expect(app.getByRole('row').filter({ hasText: 'Shop API' })).toContainText('service');
    await expect(card(app, 'About').first()).toContainText('openapi');
  });
});

test.describe('Kubernetes', () => {
  const title = 'Portal with Kubernetes';
  const crashingPod = 'shop-api-5f6d7c8b9-x4j8l';

  /** The portal starts on the tab Kubernetes of the service. */
  async function open(page: Page): Promise<Locator> {
    const app = await openApp(page, 'kubernetes', title);
    await expect(app.getByRole('heading', { name: 'Your Clusters' })).toBeVisible();
    return app;
  }

  /** A button above the portal starts it again, with other clusters. */
  async function choose(page: Page, name: string): Promise<Locator> {
    await page
      .getByRole('group', { name: 'What happens on the clusters' })
      .getByRole('button', { name })
      .click();
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(app.getByRole('heading', { name: 'Your Clusters' })).toBeVisible();
    return app;
  }

  /** The row of a cluster. A click opens its objects. */
  const cluster = (app: Locator, name: string) =>
    app.getByRole('button', { name: new RegExp(`^${name}\\s*Cluster`) });

  /** Opens a cluster and the pods of its deployment. */
  async function openPods(app: Locator, name: string, pods: string) {
    await cluster(app, name).click();
    // The row of the deployment has buttons for details. The text with the pods has none.
    const deployment = app
      .getByRole('button')
      .filter({ has: app.page().getByRole('button', { name: /Deployment/ }) });
    await deployment.getByText(pods, { exact: true }).click();
    await expect(app.getByRole('columnheader', { name: 'Total Restarts' })).toBeVisible();
  }

  /** The panel that opens for a pod, at the side of the page. */
  const panel = (page: Page, pod: string) =>
    page.getByRole('presentation').filter({ hasText: pod }).last();

  test('the tab has the clusters with their pods', async ({ page }) => {
    const app = await open(page);

    await expect(entityTitle(app)).toHaveText('Shop API');
    await expect(cluster(app, 'Production')).toContainText('3 pods');
    await expect(cluster(app, 'Production')).toContainText('No pods with errors');
    await expect(cluster(app, 'Staging')).toContainText('2 pods');
    await expect(app.getByText('Error Reporting')).toHaveCount(0);
  });

  test('a deployment has a table with its pods', async ({ page }) => {
    const app = await open(page);
    await openPods(app, 'Production', '3 pods');

    await expect(app.getByText('min replicas 2 / max replicas 6')).toBeVisible();
    await expect(app.getByText('current CPU usage: 41%')).toBeVisible();
    for (const pod of ['k2xqv', 'p8w4n', 'zt6hd']) {
      const row = app.getByRole('row').filter({ hasText: `shop-api-7c9d8b6f5-${pod}` });
      await expect(row).toContainText('Running');
      await expect(row).toContainText('1/1');
      await expect(row).toContainText('of 250m');
    }
  });

  test('a pod has a panel with its containers, the logs and the YAML', async ({ page }) => {
    const app = await open(page);
    await openPods(app, 'Production', '3 pods');
    const pod = 'shop-api-7c9d8b6f5-k2xqv';
    await app.getByText(pod).click();

    const details = panel(page, pod);
    await expect(details.getByText('registry.example.com/shop-api:1.8.0')).toBeVisible();
    await expect(details.getByText('Started: 3 days ago')).toBeVisible();
    await expect(details.getByText('Status: Running')).toBeVisible();

    await details.getByRole('button', { name: 'get logs' }).click();
    const logs = page.getByRole('dialog').last();
    await expect(logs).toContainText('shop-api logs on cluster Production');
    await expect(logs).toContainText('Listening on port 8080');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await details.getByText('YAML', { exact: true }).click();
    await expect(details.getByText('kind: Pod')).toBeVisible();
    await expect(details.getByText('backstage.io/kubernetes-id: shop-api')).toBeVisible();
  });

  test('a release that crashes is in the error reporting', async ({ page }) => {
    await open(page);
    const app = await choose(page, 'A release crashes');

    await expect(app.getByText('Error Reporting')).toBeVisible();
    const errors = app.getByRole('row').filter({ hasText: crashingPod });
    await expect(errors).toHaveCount(2);
    await expect(errors.first()).toContainText('Staging');
    await expect(errors.first()).toContainText('back-off 5m0s restarting failed container');
    await expect(errors.last()).toContainText('restarted 6 times');

    await expect(cluster(app, 'Production')).toContainText('No pods with errors');
    await expect(cluster(app, 'Staging')).toContainText('3 pods');
    await expect(cluster(app, 'Staging')).toContainText('1 pod with errors');
  });

  test('the help of an error explains it and shows the logs of the crash', async ({ page }) => {
    await open(page);
    const app = await choose(page, 'A release crashes');
    await openPods(app, 'Staging', '3 pods');

    // The old pods run, the pod of the new release does not.
    const row = app.getByRole('row').filter({ hasText: crashingPod }).last();
    await expect(row).toContainText('CrashLoopBackOff');
    await expect(row).toContainText('0/1');
    await row.getByText(crashingPod).click();

    const details = panel(page, crashingPod);
    await expect(details.getByText('registry.example.com/shop-api:1.9.0')).toBeVisible();
    await expect(details.getByText('Restarts: 6')).toBeVisible();
    await details.getByRole('button', { name: 'fix issue' }).first().click();

    const help = page.getByRole('dialog').last();
    await expect(help).toContainText('has crashed many times');
    await expect(help).toContainText('Check the crash logs for stacktraces');
    await expect(help).toContainText('Error: the setting PAYMENTS_URL is missing');
  });

  test('a cluster that does not answer gives a warning', async ({ page }) => {
    await open(page);
    const app = await choose(page, 'A cluster does not answer');

    await expect(app.getByText('There was a problem retrieving Kubernetes objects')).toBeVisible();
    await expect(cluster(app, 'Production')).toContainText('3 pods');
    await expect(cluster(app, 'Staging')).toContainText('0 pods');
  });

  test('an entity without the annotation has no tab', async ({ page }) => {
    const app = await open(page);
    const tab = app.getByRole('main').getByRole('link', { name: 'Kubernetes' });
    await expect(tab).toBeVisible();

    await navigate(app, 'Catalog');
    await app.getByRole('link', { name: 'Shop frontend' }).first().click();
    await expect(entityTitle(app)).toHaveText('Shop frontend');
    await expect(app.getByText('The website of the shop.')).toBeVisible();
    await expect(tab).toHaveCount(0);
  });
});

test.describe('user settings', () => {
  const title = 'Portal with settings';

  /** The portal starts on the settings page, signed in. */
  async function open(page: Page): Promise<Locator> {
    const app = await openApp(page, 'user-settings', title);
    await expect(app.getByText('Appearance')).toBeVisible();
    return app;
  }

  /** What the panel below the portal shows for a key of the local storage. */
  const stored = (page: Page, key: string) => page.getByRole('status', { name: `Stored ${key}` });

  const darkBlog = /(^|\s)dark(\s|$)/;

  test('the page has the profile and the identity of the person', async ({ page }) => {
    const app = await open(page);

    await expect(nav(app).getByRole('link')).toHaveText(['Catalog', 'Releases', 'Settings']);
    await expect(app.getByRole('tab')).toHaveText([
      'General',
      'Authentication Providers',
      'Feature Flags',
    ]);
    await expect(app.getByText('grace@example.com')).toBeVisible();
    await expect(app.getByText('User Entity:')).toBeVisible();

    // The teams of the identity are links to the catalog.
    await app.getByRole('link', { name: 'Team Backend' }).click();
    await expect(entityTitle(app)).toHaveText('Team Backend');
    await expect(app.getByText('The team for services and data.')).toBeVisible();
  });

  test('the theme of the settings is the theme of the blog too', async ({ page }) => {
    const app = await open(page);
    await expect(page.locator('html')).not.toHaveClass(darkBlog);
    await expect(stored(page, 'theme')).toHaveText('nothing');

    await app.getByTitle('Select Dark').click();
    await expect(page.locator('body')).toHaveAttribute('data-theme-mode', 'dark');
    await expect(page.locator('html')).toHaveClass(darkBlog);
    await expect(stored(page, 'theme')).toHaveText('dark');
    await expect(page.getByRole('button', { name: 'Switch to light theme' })).toBeVisible();

    // The toggle of the blog changes the portal, as before.
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(page.locator('html')).not.toHaveClass(darkBlog);
    await expect(page.locator('body')).toHaveAttribute('data-theme-mode', 'light');
    await expect(stored(page, 'theme')).toHaveText('light');

    // Without a choice the system decides. The browser of the tests has a light one.
    await app.getByTitle('Select Dark').click();
    await expect(page.locator('html')).toHaveClass(darkBlog);
    await app.getByTitle('Select Auto Theme').click();
    await expect(page.locator('html')).not.toHaveClass(darkBlog);
    await expect(stored(page, 'theme')).toHaveText('nothing');
  });

  test('a second language changes the texts that have a translation', async ({ page }) => {
    const app = await open(page);

    await app.getByRole('button', { name: 'English' }).click();
    await expect(page.getByRole('option')).toHaveText(['English', 'Deutsch']);
    await page.getByRole('option', { name: 'Deutsch' }).click();

    await expect(app.getByText('Darstellung')).toBeVisible();
    await expect(app.getByText('Backstage-Identität')).toBeVisible();
    await expect(app.getByRole('button', { name: 'Dunkel' })).toBeVisible();
    await expect(stored(page, 'language')).toHaveText('de');
    // The navigation and the tabs have no translation in this portal.
    await expect(nav(app).getByRole('link')).toHaveText(['Catalog', 'Releases', 'Settings']);
    await expect(app.getByRole('tab', { name: 'General' })).toBeVisible();
  });

  test('another browser has none of the settings', async ({ page }) => {
    const app = await open(page);
    await app.getByTitle('Select Dark').click();
    await app.getByRole('button', { name: 'English' }).click();
    await page.getByRole('option', { name: 'Deutsch' }).click();
    await expect(app.getByText('Darstellung')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(darkBlog);

    await page.getByRole('button', { name: 'Open the portal in another browser' }).click();

    await expect(app.getByText('Appearance')).toBeVisible();
    await expect(page.locator('html')).not.toHaveClass(darkBlog);
    await expect(page.locator('body')).toHaveAttribute('data-theme-mode', 'light');
    await expect(stored(page, 'theme')).toHaveText('nothing');
    // The portal starts with its first language, and stores it.
    await expect(stored(page, 'language')).toHaveText('en');
    // The person is the same: the sign-in is not a setting of the browser.
    await expect(app.getByText('grace@example.com')).toBeVisible();
  });

  test('an account at a provider is connected and disconnected', async ({ page }) => {
    const app = await open(page);
    await app.getByRole('tab', { name: 'Authentication Providers' }).click();

    await expect(app.getByText('Available Providers')).toBeVisible();
    await expect(
      app.getByText('Provides authentication towards GitHub APIs and identities'),
    ).toBeVisible();
    await expect(app.getByText('grace-h')).toHaveCount(0);

    await app.getByRole('button', { name: 'Sign in' }).click();
    await expect(app.getByText('grace-h', { exact: true })).toBeVisible();
    await expect(app.getByText('grace-h@users.noreply.github.example')).toBeVisible();

    await app.getByRole('button', { name: 'Sign out' }).click();
    await expect(app.getByText('grace-h', { exact: true })).toHaveCount(0);
    await expect(app.getByRole('button', { name: 'Sign in' })).toBeVisible();
    // The person is still signed in to the portal.
    await app.getByRole('tab', { name: 'General' }).click();
    await expect(app.getByText('grace@example.com')).toBeVisible();
  });

  test('the feature flags of the plugins are on the third tab', async ({ page }) => {
    const app = await open(page);
    await app.getByRole('tab', { name: 'Feature Flags' }).click();

    await expect(app.getByText('release-details', { exact: true })).toBeVisible();
    await expect(app.getByText('release-calendar', { exact: true })).toBeVisible();
  });

  test('a sign-out shows the sign-in page, on the same page of the blog', async ({ page }) => {
    const app = await open(page);
    await app.getByRole('button', { name: 'more' }).click();
    await page.getByRole('menuitem', { name: 'Sign Out' }).click();

    await expect(app.getByRole('heading', { name: 'You are signed out' })).toBeVisible();
    await expect(app.getByText('grace@example.com')).toHaveCount(0);
    await expect(page).toHaveURL(/\/blog\/user-settings\/$/);

    await app.getByRole('button', { name: 'Sign in as Grace' }).click();
    await expect(app.getByText('grace@example.com')).toBeVisible();
  });
});

test.describe('teams and people', () => {
  const title = 'Organization portal';

  const open = (page: Page) => openApp(page, 'teams-and-people', title);

  /** A config starts the portal again, on the page of the department. */
  async function choose(page: Page, name: string): Promise<Locator> {
    await page
      .getByRole('group', { name: 'Config of the org plugin' })
      .getByRole('button', { name })
      .click();
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(entityTitle(app)).toHaveText('Engineering');
    return app;
  }

  const config = (page: Page) => page.getByLabel('app-config.yaml');
  /** A card of the org plugin, by a part of its title. */
  const card = (app: Locator, name: string | RegExp) =>
    app.locator('article').filter({ has: app.page().getByRole('heading', { name }) });
  const members = (app: Locator) => card(app, /members \(/);
  const ownership = (app: Locator) => card(app, 'Ownership');
  /** The tiles of the ownership card: a count, a type and a kind. */
  const tiles = (app: Locator) => ownership(app).getByRole('link');

  const everything = [
    /2\s*services/i,
    /1\s*website/i,
    /1\s*openapi/i,
    /1\s*system/i,
    /1\s*database/i,
  ];

  test('the page of a department has its profile, its member and its teams', async ({ page }) => {
    const app = await open(page);

    await expect(entityTitle(app)).toHaveText('Engineering');
    await expect(app.getByRole('link', { name: 'engineering@example.com' })).toBeVisible();
    await expect(app.getByRole('heading', { name: 'Engineering members (1 of 1)' })).toBeVisible();
    await expect(members(app)).toContainText('Margaret');
    await expect(members(app)).toContainText('Head of engineering.');
    // Without a config only the ownership card has a switch.
    await expect(app.getByRole('switch')).toHaveCount(1);
    await expect(config(page)).toHaveCount(0);

    await app.getByRole('link', { name: 'Team Web' }).click();
    await expect(entityTitle(app)).toHaveText('Team Web');
    await expect(app.getByRole('heading', { name: 'Team Web members (2 of 2)' })).toBeVisible();
    await expect(members(app)).toContainText('Ada');
    await expect(members(app)).toContainText('Alan');
    // The parent group is a link back.
    await app.getByRole('link', { name: 'Engineering' }).click();
    await expect(entityTitle(app)).toHaveText('Engineering');
  });

  test('a team owns software, and a tile opens the catalog with a filter', async ({ page }) => {
    const app = await open(page);
    await app.getByRole('link', { name: 'Team Backend' }).click();

    await expect(app.getByRole('heading', { name: 'Team Backend members (2 of 2)' })).toBeVisible();
    await expect(tiles(app)).toHaveText([
      /2\s*services/i,
      /1\s*openapi/i,
      /1\s*system/i,
      /1\s*database/i,
    ]);

    await tiles(app).first().click();
    await expect(
      app.getByRole('heading', { name: 'All service Components (2)', level: 2 }),
    ).toBeVisible();
    await expect(app.getByRole('link', { name: 'Shop API' })).toBeVisible();
    await expect(app.getByRole('link', { name: 'Invoice worker' })).toBeVisible();
    await expect(app.getByRole('link', { name: 'Shop frontend' })).toHaveCount(0);
  });

  test('a department owns nothing itself, and everything with the switch', async ({ page }) => {
    const app = await open(page);

    await expect(ownership(app)).toBeVisible();
    await expect(tiles(app)).toHaveCount(0);

    await app.getByText('Include indirect ownership').click();
    await expect(tiles(app)).toHaveText(everything);
  });

  test('the page of a person has the teams of the person and what they own', async ({ page }) => {
    const app = await open(page);
    await app.getByRole('link', { name: 'Team Backend' }).click();
    await expect(members(app)).toContainText('Linus');

    await members(app).getByText('Grace', { exact: true }).click();
    await expect(entityTitle(app)).toHaveText('Grace');
    await expect(app.getByRole('link', { name: 'grace@example.com' })).toBeVisible();
    await expect(app.getByRole('link', { name: 'Team Backend' })).toBeVisible();
    // For a person the card starts with the groups of the person.
    await expect(tiles(app)).toHaveText([
      /2\s*services/i,
      /1\s*openapi/i,
      /1\s*system/i,
      /1\s*database/i,
    ]);
  });

  test('a person of the department itself owns nothing', async ({ page }) => {
    const app = await open(page);

    await members(app).getByText('Margaret', { exact: true }).click();
    await expect(entityTitle(app)).toHaveText('Margaret');
    await expect(app.getByRole('link', { name: 'Engineering' })).toBeVisible();
    await expect(ownership(app)).toBeVisible();
    await expect(tiles(app)).toHaveCount(0);
  });

  test('a config gives the members card a switch for the groups below', async ({ page }) => {
    await open(page);
    const app = await choose(page, 'A switch for the members');

    await expect(config(page)).toHaveText(
      'app:\n  extensions:\n    - entity-card:org/members-list:\n        config:\n          showAggregateMembersToggle: true',
    );
    await expect(app.getByRole('switch')).toHaveCount(2);
    await expect(app.getByRole('heading', { name: 'Engineering members (1 of 1)' })).toBeVisible();

    await app.getByText('Include subgroups').click();
    await expect(app.getByRole('heading', { name: 'Engineering members (5 of 5)' })).toBeVisible();
    for (const name of ['Ada', 'Alan', 'Grace', 'Linus', 'Margaret']) {
      await expect(members(app).getByText(name, { exact: true })).toBeVisible();
    }

    // The search field of the card filters the list.
    await members(app).getByRole('searchbox').fill('gra');
    await expect(members(app).getByText('Grace', { exact: true })).toBeVisible();
    await expect(members(app).getByText('Ada', { exact: true })).toHaveCount(0);
  });

  test('a config starts both cards with the groups below', async ({ page }) => {
    await open(page);
    const app = await choose(page, 'Everything below, always');

    await expect(app.getByRole('heading', { name: 'Engineering members (5 of 5)' })).toBeVisible();
    await expect(tiles(app)).toHaveText(everything);
    await expect(config(page)).toContainText('initialRelationAggregation: aggregated');
  });
});

test.describe('registering a service', () => {
  const title = 'Shop portal';
  const host = 'https://git.example.com/shop';
  const paymentsFile = `${host}/payments/blob/main/catalog-info.yaml`;

  /** The portal opens on the page "Register an existing component". */
  async function open(page: Page): Promise<Locator> {
    const app = await openApp(page, 'registering-a-service', title);
    await expect(field(app)).toBeVisible();
    return app;
  }

  const field = (app: Locator) => app.locator('input[name="url"]');
  const panel = (page: Page) => page.locator('#code-host');
  const locations = (page: Page) =>
    panel(page).getByRole('list', { name: /Locations that the catalog reads/ });

  /** The panel types one of its four addresses into the field of the page. */
  async function useAddress(page: Page, index: number) {
    await panel(page).getByRole('button', { name: 'Use this address' }).nth(index).click();
  }

  /** The first address is a file that the catalog does not read so far. */
  async function registerPayments(page: Page, app: Locator) {
    await useAddress(page, 0);
    await expect(field(app)).toHaveValue(paymentsFile);
    await app.getByRole('button', { name: 'Analyze' }).click();
    await expect(
      app.getByText('The following entities will be added to the catalog:'),
    ).toBeVisible();
    await app.getByRole('button', { name: 'Import' }).click();
    await expect(
      app.getByText('The following entities have been added to the catalog:'),
    ).toBeVisible();
  }

  test('the catalog reads three files at the start', async ({ page }) => {
    await open(page);

    await expect(panel(page).getByRole('status')).toHaveText('No pull request so far.');
    await expect(panel(page).getByText('Locations that the catalog reads: 3')).toBeVisible();
    await expect(locations(page).getByRole('listitem')).toHaveText([
      `${host}/shop-frontend/blob/main/catalog-info.yaml`,
      `${host}/shop-api/blob/main/catalog-info.yaml`,
      `${host}/invoice-worker/blob/main/catalog-info.yaml`,
    ]);
  });

  test('a file is registered with all its entities', async ({ page }) => {
    const app = await open(page);

    await useAddress(page, 0);
    await app.getByRole('button', { name: 'Analyze' }).click();

    // The review step lists what the file has. Nothing is saved so far.
    await expect(
      app.getByText('The following entities will be added to the catalog:'),
    ).toBeVisible();
    await expect(app.getByText('payments-api')).toBeVisible();
    await expect(panel(page).getByText('Locations that the catalog reads: 3')).toBeVisible();

    await app.getByRole('button', { name: 'Import' }).click();
    await expect(
      app.getByText('The following entities have been added to the catalog:'),
    ).toBeVisible();
    await expect(panel(page).getByText('Locations that the catalog reads: 4')).toBeVisible();
    await expect(locations(page).getByRole('listitem').last()).toHaveText(paymentsFile);

    await app.getByRole('button', { name: 'View Component' }).click();
    await expect(entityTitle(app)).toHaveText('Payments API');
    await expect(app.getByRole('link', { name: 'Team Backend' }).first()).toBeVisible();
  });

  test('a file that the catalog already reads is refreshed', async ({ page }) => {
    const app = await open(page);

    await useAddress(page, 1);
    await app.getByRole('button', { name: 'Analyze' }).click();

    await expect(
      app.getByText('The following locations already exist in the catalog:'),
    ).toBeVisible();
    await expect(app.getByRole('button', { name: 'Import' })).toHaveCount(0);
    await app.getByRole('button', { name: 'Refresh' }).click();
    await expect(
      app.getByText('A refresh was triggered for the following locations:'),
    ).toBeVisible();
    await expect(panel(page).getByText('Locations that the catalog reads: 3')).toBeVisible();
  });

  test('a file with a mistake is not registered', async ({ page }) => {
    const app = await open(page);

    await useAddress(page, 2);
    await app.getByRole('button', { name: 'Analyze' }).click();

    await expect(app.getByText("must have required property 'owner'")).toBeVisible();
    await expect(field(app)).toBeVisible();
    await expect(panel(page).getByText('Locations that the catalog reads: 3')).toBeVisible();
  });

  test('a repository without a file gets one with a pull request', async ({ page }) => {
    const app = await open(page);

    await useAddress(page, 3);
    await app.getByRole('button', { name: 'Analyze' }).click();

    // The form writes the file. It needs an owner.
    await expect(app.locator('input[name="componentName"]')).toHaveValue('recommendations');
    await app.getByRole('combobox').first().click();
    await page.getByRole('option', { name: 'Team Web' }).click();
    await app.getByRole('button', { name: 'Create PR' }).click();

    await expect(app.getByText('The following Pull Request has been opened:')).toBeVisible();
    const pullRequests = panel(page).getByRole('list', { name: 'Pull requests at the code host' });
    await expect(pullRequests.getByRole('listitem')).toContainText([
      '#1 in recommendations: Add catalog-info.yaml config file (open)',
    ]);

    // The location is registered before the file is there.
    await app.getByRole('button', { name: 'Import' }).click();
    await expect(
      app.getByText('Your entities will be imported as soon as the Pull Request is merged.'),
    ).toBeVisible();
    await expect(locations(page).getByRole('listitem')).toHaveCount(4);
    await expect(locations(page).getByRole('listitem').last()).toHaveText(
      `${host}/recommendations/blob/main/catalog-info.yaml`,
    );

    await navigate(app, 'Catalog');
    await expect(app.getByRole('link', { name: 'Shop frontend' })).toBeVisible();
    await expect(app.getByRole('link', { name: 'recommendations' })).toHaveCount(0);

    await panel(page).getByRole('button', { name: 'Merge pull request #1' }).click();
    await expect(pullRequests.getByRole('listitem')).toContainText(['(merged)']);
    await expect(panel(page).getByRole('button', { name: /Merge pull request/ })).toHaveCount(0);

    // The list of the catalog is read when the page opens.
    await navigate(app, 'Register Existing Component');
    await navigate(app, 'Catalog');
    await expect(app.getByRole('link', { name: 'recommendations' })).toBeVisible();
    await app.getByRole('link', { name: 'recommendations' }).click();
    await expect(entityTitle(app)).toHaveText('recommendations');
    await expect(app.getByRole('link', { name: 'Team Web' }).first()).toBeVisible();
  });

  test('an entity is unregistered with the location of its file', async ({ page }) => {
    const app = await open(page);
    await registerPayments(page, app);
    await app.getByRole('button', { name: 'View Component' }).click();
    await expect(entityTitle(app)).toHaveText('Payments API');

    await app.getByRole('button', { name: 'More actions' }).click();
    await page.getByRole('menuitem', { name: 'Unregister entity' }).click();
    const dialog = page.getByRole('dialog', { name: /Are you sure you want to unregister/ });
    await expect(dialog).toContainText('payments-api');
    await expect(dialog).toContainText(`url:${paymentsFile}`);
    await dialog.getByRole('button', { name: 'Unregister Location' }).click();

    await expect(panel(page).getByText('Locations that the catalog reads: 3')).toBeVisible();
    await expect(app.getByRole('link', { name: 'Shop frontend' })).toBeVisible();
    await expect(app.getByRole('link', { name: 'Payments', exact: true })).toHaveCount(0);
  });

  test('the panel says where the field for the address is', async ({ page }) => {
    const app = await open(page);

    await navigate(app, 'Catalog');
    await useAddress(page, 0);
    await expect(panel(page).getByRole('alert')).toContainText(
      'Open "Register Existing Component" first.',
    );

    await navigate(app, 'Register Existing Component');
    await useAddress(page, 0);
    await expect(panel(page).getByRole('alert')).toHaveCount(0);
    await expect(field(app)).toHaveValue(paymentsFile);
  });

  test('"Start again" forgets everything', async ({ page }) => {
    const app = await open(page);
    await registerPayments(page, app);
    await expect(panel(page).getByText('Locations that the catalog reads: 4')).toBeVisible();

    await panel(page).getByRole('button', { name: 'Start again' }).click();

    await expect(panel(page).getByText('Locations that the catalog reads: 3')).toBeVisible();
    await expect(field(app)).toHaveValue('');
  });
});

test.describe('the catalog graph', () => {
  const title = 'Graph portal';

  /** The portal opens on the graph page, with the first question. */
  async function open(page: Page): Promise<Locator> {
    const app = await openApp(page, 'catalog-graph', title);
    await expect(boxes(app).first()).toBeVisible();
    return app;
  }

  /** A question starts the portal again with another config of the graph page. */
  async function ask(page: Page, question: string): Promise<Locator> {
    await page
      .getByRole('group', { name: 'Questions for the graph' })
      .getByRole('button', { name: question })
      .click();
    const app = page.locator(`[data-backstage-app="${title}"]`);
    await expect(boxes(app).first()).toBeVisible();
    return app;
  }

  const config = (page: Page) => page.getByLabel('app-config.yaml');
  const graph = (app: Locator) => app.locator('svg#dependency-graph');
  /** The boxes of the picture. Each one is an entity. */
  const boxes = (app: Locator) => graph(app).locator('g[data-testid="node"]');
  const box = (app: Locator, name: string) =>
    boxes(app).filter({ has: app.page().getByText(name, { exact: true }) });
  /** The names on the boxes, sorted. The order in the picture is the one of the layout. */
  const names = async (app: Locator) => (await boxes(app).locator('text').allTextContents()).sort();
  /** The names on the lines of the picture. */
  const lines = (app: Locator) => graph(app).locator('g[data-testid="label"]');
  const count = async (app: Locator, name: string) =>
    (await lines(app).allTextContents()).filter((text) => text === name).length;

  const shop = [
    'Invoice worker',
    'Orders API',
    'Orders database',
    'Shop',
    'Shop API',
    'Shop frontend',
    'Team Backend',
  ];
  const payments = ['Payments', 'Payments API', 'Payments database', 'Payments service'];

  test('the first question draws the parts of the shop and its owner', async ({ page }) => {
    const app = await open(page);

    await expect.poll(() => names(app)).toEqual(shop);
    await expect.poll(() => count(app, 'hasPart / partOf')).toBe(5);
    await expect.poll(() => count(app, 'ownerOf / ownedBy')).toBe(1);
    await expect(lines(app)).toHaveCount(6);
    await expect(app.getByRole('spinbutton')).toHaveValue('1');
    await expect(config(page)).toHaveText(
      'app:\n  extensions:\n    - page:catalog-graph:\n        config:\n          rootEntityRefs:\n            - system:default/shop\n          maxDepth: 1',
    );
  });

  test('a question follows only the dependencies of the database', async ({ page }) => {
    await open(page);
    const app = await ask(page, 'What breaks with the database?');

    await expect.poll(() => names(app)).toEqual(['Invoice worker', 'Orders database', 'Shop API']);
    await expect(lines(app)).toHaveText(['dependsOn / dependencyOf', 'dependsOn / dependencyOf']);
    await expect(config(page)).toContainText(
      'selectedRelations:\n            - dependsOn\n            - dependencyOf',
    );
  });

  test('the orders API has a consumer in the other system', async ({ page }) => {
    await open(page);
    const app = await ask(page, 'Who uses the orders API?');

    await expect
      .poll(() => names(app))
      .toEqual(['Orders API', 'Payments service', 'Shop API', 'Shop frontend']);
    await expect.poll(() => count(app, 'consumesApi / apiConsumedBy')).toBe(2);
    await expect.poll(() => count(app, 'apiProvidedBy / providesApi')).toBe(1);
  });

  test('the ownership of a team has no people', async ({ page }) => {
    await open(page);
    const app = await ask(page, 'What does the backend team own?');

    await expect
      .poll(() => names(app))
      .toEqual([...shop.filter((name) => name !== 'Shop frontend'), ...payments].sort());
    await expect(lines(app)).toHaveCount(9);
    await expect.poll(() => count(app, 'ownerOf / ownedBy')).toBe(9);
  });

  test('a graph without limits has every entity of the catalog', async ({ page }) => {
    await open(page);
    const app = await ask(page, 'Everything');

    await expect
      .poll(() => names(app))
      .toEqual([...shop, ...payments, 'Team Web', 'Ada', 'Grace', 'Linus'].sort());
    await expect(app.getByRole('spinbutton')).toHaveValue('');
  });

  test('a click on a box makes it the start, and the depth adds steps', async ({ page }) => {
    const app = await open(page);

    await box(app, 'Shop API').click();
    await expect.poll(() => names(app)).toEqual(shop.filter((name) => name !== 'Shop frontend'));
    await expect.poll(() => count(app, 'dependsOn / dependencyOf')).toBe(2);

    await app.getByRole('spinbutton').fill('2');
    await expect.poll(() => names(app)).toEqual([...shop, ...payments, 'Grace', 'Linus'].sort());
  });

  test('the switches draw all relations, and both directions', async ({ page }) => {
    const app = await open(page);
    await expect(lines(app)).toHaveCount(6);

    // Without "Simplified", the picture has the relations between the parts too.
    await app.getByText('Simplified').click();
    await expect.poll(() => count(app, 'dependsOn / dependencyOf')).toBe(3);
    await expect.poll(() => count(app, 'ownerOf / ownedBy')).toBe(5);
    await expect(lines(app)).toHaveCount(15);
    await expect.poll(() => names(app)).toEqual(shop);

    // Without "Merge relations", a relation is two lines.
    await app.getByText('Merge relations').click();
    await expect(lines(app)).toHaveCount(30);
    await expect.poll(() => count(app, 'hasPart')).toBe(5);
    await expect.poll(() => count(app, 'partOf')).toBe(5);
    await expect.poll(() => count(app, 'hasPart / partOf')).toBe(0);
  });

  test('a box opens its entity page, and the card of the page opens the graph', async ({
    page,
  }) => {
    const app = await open(page);

    await box(app, 'Orders API').click({ modifiers: ['Shift'] });
    await expect(entityTitle(app)).toHaveText('Orders API');
    await expect(app.getByRole('heading', { name: 'Relations' })).toBeVisible();

    await app.getByRole('link', { name: 'View graph' }).click();
    await expect(app.getByRole('spinbutton')).toHaveValue('1');
    await expect
      .poll(() => names(app))
      .toEqual([
        'Orders API',
        'Payments service',
        'Shop',
        'Shop API',
        'Shop frontend',
        'Team Backend',
      ]);
  });

  test('the wheel scrolls the post, and zooms the graph only with the Ctrl key', async ({
    page,
  }) => {
    const app = await open(page);
    await graph(app).evaluate((node) => node.scrollIntoView({ block: 'center' }));
    const area = (await graph(app).boundingBox())!;
    const workspace = graph(app).locator('g#workspace');
    const zoom = await workspace.getAttribute('transform');
    const scrollY = () => page.evaluate(() => window.scrollY);
    const before = await scrollY();

    await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
    await page.mouse.wheel(0, 200);
    await expect.poll(scrollY).toBeGreaterThan(before);
    expect(await workspace.getAttribute('transform')).toBe(zoom);

    const scrolled = await scrollY();
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -100);
    await page.keyboard.up('Control');
    await expect.poll(() => workspace.getAttribute('transform')).toContain('scale(');
    expect(await workspace.getAttribute('transform')).not.toBe(zoom);
    expect(await scrollY()).toBe(scrolled);
  });
});
