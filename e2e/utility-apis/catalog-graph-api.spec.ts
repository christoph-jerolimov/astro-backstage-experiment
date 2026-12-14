import { expect, test, type Locator, type Page } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'catalog-graph-api';
const TITLE = 'Graph API app';

test.describe('CatalogGraphApi', () => {
  testPost(POST, { ref: 'catalogGraphApiRef', id: 'plugin.catalog-graph.service' });

  const graph = (app: Locator) => app.locator('svg#dependency-graph');
  /** The names on the boxes of the picture, sorted. Each box is an entity. */
  const names = async (app: Locator) =>
    (await graph(app).locator('g[data-testid="node"] text').allTextContents()).sort();
  /** The names on the lines of the picture, sorted. */
  const lines = async (app: Locator) =>
    (await graph(app).locator('g[data-testid="label"]').allTextContents()).sort();
  const relations = (app: Locator) => app.getByRole('table', { name: 'Known relations' });

  /** A button above the app starts it again with another catalog graph API. */
  async function choose(page: Page, name: string): Promise<Locator> {
    await page
      .getByRole('group', { name: 'Catalog graph API' })
      .getByRole('button', { name })
      .click();
    const app = page.locator(`[data-backstage-app="${TITLE}"]`);
    await expect(relations(app)).toBeVisible();
    return app;
  }

  test('the API of the plugin does not know the reviews', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await expect(app.getByRole('status')).toHaveText(
      'The graph knows 14 relations in 7 pairs, and follows 14 of them by default.',
    );
    await expect(relations(app).getByRole('row')).toHaveCount(8);
    await expect(relations(app).getByRole('row', { name: 'hasMember' })).toContainText(
      'memberOfYes',
    );
    await expect(relations(app)).not.toContainText('reviewerOf');

    await navigate(app, 'Catalog Graph');
    await expect.poll(() => names(app)).toEqual(['Ada', 'Shop frontend', 'Team Web']);
    await expect.poll(() => lines(app)).toEqual(['hasMember / memberOf', 'ownerOf / ownedBy']);
  });

  test('the API of the module adds the reviews and hides the members', async ({ page }) => {
    await openApp(page, POST, TITLE);
    const app = await choose(page, 'The API of the module');

    await expect(app.getByRole('status')).toHaveText(
      'The graph knows 16 relations in 8 pairs, and follows 14 of them by default.',
    );
    await expect(relations(app).getByRole('row', { name: 'reviewerOf' })).toContainText(
      'reviewedByYes',
    );
    await expect(relations(app).getByRole('row', { name: 'hasMember' })).toContainText(
      'memberOfNo',
    );

    await navigate(app, 'Catalog Graph');
    await expect.poll(() => names(app)).toEqual(['Shop API', 'Shop frontend', 'Team Web']);
    await expect.poll(() => lines(app)).toEqual(['ownerOf / ownedBy', 'reviewerOf / reviewedBy']);

    // The filter offers the hidden relation, a viewer adds it to the ones of the default.
    const filter = app.getByRole('combobox', { name: 'Relations' });
    await filter.getByRole('button', { name: 'Open' }).click();
    await page.getByRole('option', { name: 'hasMember' }).click();
    await expect.poll(() => names(app)).toEqual(['Ada', 'Shop API', 'Shop frontend', 'Team Web']);
    await expect.poll(() => lines(app)).toContain('hasMember / memberOf');
  });
});
