import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'route-resolution-api';

test.describe('RouteResolutionApi', () => {
  testPost(POST, { ref: 'coreApis.routeResolution', id: 'core.route-resolution' });

  test('resolves route refs to paths, and paths to extensions', async ({ page }) => {
    const app = await openApp(page, POST, 'Route resolution API app');

    await expect(app.getByRole('list', { name: 'Routes' }).getByRole('listitem')).toHaveText([
      'books (Route): /books',
      'book (Sub-route): /books/dune',
      'shelf (Route): /shelves/scifi',
      'shelfBooks from /shelves/scifi (Route): /shelves/scifi/books',
      'help (External route): /help',
      'chat (External route): undefined, no extension of the app has this route',
    ]);

    const matches = app.getByRole('list', { name: 'Matches' }).getByRole('listitem');
    const match = async (path: string) => {
      await app.getByRole('textbox', { name: 'Path' }).fill(path);
      await app.getByRole('button', { name: 'Match' }).click();
    };

    await app.getByRole('button', { name: 'Match' }).click();
    await expect(matches).toHaveText([
      'page:library/shelf at /shelves/scifi, pattern /shelves/:shelfId, shelfId=scifi',
      'sub-page:library/shelf-books at /shelves/scifi/books, pattern /shelves/:shelfId/books, shelfId=scifi',
    ]);

    await match('/books/dune');
    await expect(matches).toHaveText(['page:library/books at /books, pattern /books']);

    await match('/nowhere');
    await expect(matches).toHaveCount(0);
    await expect(app.getByRole('status')).toHaveText('No extension has this path.');
  });

  test('the links of the API and of useRouteRef lead to the same pages', async ({ page }) => {
    const app = await openApp(page, POST, 'Route resolution API app');

    await app.getByRole('link', { name: '/shelves/scifi/books' }).click();
    await expect(app.getByRole('status')).toHaveText('The app is at /shelves/scifi/books.');
    await expect(app.getByText('Dune, Solaris')).toBeVisible();

    await navigate(app, 'Routes');
    await app.getByRole('link', { name: '/help' }).click();
    await expect(app.getByText('Ask at the desk.')).toBeVisible();

    await navigate(app, 'Books');
    await app.getByRole('link', { name: 'Dune' }).click();
    await expect(app.getByRole('status')).toHaveText('The app is at /books/dune.');
    await app.getByRole('link', { name: 'The shelf with science fiction' }).click();
    await expect(app.getByRole('status')).toHaveText('The app is at /shelves/scifi/books.');
  });
});
