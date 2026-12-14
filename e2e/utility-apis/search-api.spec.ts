import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'search-api';

test.describe('SearchApi', () => {
  testPost(POST, { ref: 'searchApiRef', id: 'plugin.search.queryservice' });

  test('sends queries with a term, types, filters and a cursor from an own page', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Search API app');
    const results = app.getByRole('list', { name: 'Results' }).getByRole('listitem');
    const count = app.getByRole('status', { name: 'Number of results' });
    const queries = app.getByRole('list', { name: 'Queries' }).getByRole('listitem');
    const choose = async (label: RegExp, option: string) => {
      await app.getByRole('button', { name: label }).click();
      await page.getByRole('option', { name: option, exact: true }).click();
    };

    await expect(count).toHaveText('2 of 5 results');
    await expect(results).toHaveText(['1. Shop frontend (software-catalog)', /2\. Shop API/]);
    await expect(queries).toHaveText(['{"term":"","pageLimit":2}']);
    await expect(app.getByRole('button', { name: 'Previous page' })).toBeDisabled();

    await app.getByRole('button', { name: 'Next page' }).click();
    await expect(results).toHaveText([/3\. Invoice worker/, /4\. How do I deploy the shop\?/]);
    await expect(queries.last()).toHaveText('{"term":"","pageLimit":2,"pageCursor":"MQ=="}');
    await app.getByRole('button', { name: 'Next page' }).click();
    await expect(results).toHaveText([/5\. Who do I ask about invoices\? \(faq\)/]);
    await expect(app.getByRole('button', { name: 'Next page' })).toBeDisabled();
    await app.getByRole('button', { name: 'Previous page' }).click();
    await expect(results).toHaveCount(2);

    await app.getByRole('textbox', { name: 'Term' }).fill('shop');
    await choose(/Type/, 'faq');
    await app.getByRole('button', { name: 'Query' }).click();
    await expect(count).toHaveText('1 of 1 results');
    await expect(queries.last()).toHaveText('{"term":"shop","types":["faq"],"pageLimit":2}');

    await choose(/Type/, 'any');
    await choose(/Owner/, 'team-web');
    await choose(/Page limit/, '25');
    await app.getByRole('button', { name: 'Query' }).click();
    await expect(results).toHaveText([/1\. Shop frontend/, /2\. How do I deploy the shop\?/]);
    await expect(queries.last()).toHaveText(
      '{"term":"shop","filters":{"owner":"team-web"},"pageLimit":25}',
    );
  });

  test('lists the queries of the search context and of the search page', async ({ page }) => {
    const app = await openApp(page, POST, 'Search API app');
    const queries = app.getByRole('list', { name: 'Queries' }).getByRole('listitem');
    const heading = app.getByRole('heading', { name: /Queries that the search API got/ });

    // The context has no query for an empty search.
    await navigate(app, 'Context');
    await expect(heading).toHaveText('Queries that the search API got: 1');
    await expect(app.getByRole('status', { name: 'Number of results' })).toHaveText(
      '0 of 0 results',
    );

    await app.getByRole('textbox', { name: 'Term of the context' }).fill('shop');
    await expect(app.getByRole('status', { name: 'Number of results' })).toHaveText(
      '2 of 3 results',
    );
    await expect(queries.last()).toHaveText(
      '{"term":"shop","types":[],"filters":{},"pageLimit":2}',
    );
    await app.getByRole('button', { name: 'Next page' }).click();
    await expect(queries.last()).toHaveText(
      '{"term":"shop","types":[],"filters":{},"pageLimit":2,"pageCursor":"MQ=="}',
    );
    await expect(app.getByRole('list', { name: 'Results' }).getByRole('listitem')).toHaveText([
      /3\. How do I deploy the shop\?/,
    ]);

    await navigate(app, 'Search');
    await app.getByRole('textbox').first().fill('invoice');
    await expect(app.getByRole('link', { name: 'Who do I ask about invoices?' })).toBeVisible();
    await expect(app.getByRole('link', { name: 'Shop frontend' })).toHaveCount(0);
    await navigate(app, 'Query');
    await expect(queries.filter({ hasText: '"term":"invoice"' }).first()).toBeVisible();
  });
});
