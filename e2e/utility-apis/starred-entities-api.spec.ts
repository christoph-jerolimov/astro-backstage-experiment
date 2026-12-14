import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'starred-entities-api';

test.describe('StarredEntitiesApi', () => {
  testPost(POST, { ref: 'starredEntitiesApiRef', id: 'catalog-react.starred-entities' });

  test('toggles stars, shares them with the catalog plugin and keeps them in memory', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Starred entities app');
    const count = app.getByRole('status', { name: 'Number of stars' });
    const storage = app.getByRole('status', { name: 'Storage' });
    const row = (name: string) =>
      app.getByRole('list', { name: 'Entities' }).getByRole('listitem').filter({ hasText: name });

    await expect(count).toHaveText('1 starred');
    await expect(row('Shop API').getByRole('button')).toHaveAttribute('aria-pressed', 'true');
    await expect(storage).toContainText('["component:default/shop-api"]');

    await row('Invoice worker').getByRole('button', { name: 'Star' }).click();
    await row('Team Web').getByRole('button', { name: 'Star' }).click();
    await expect(count).toHaveText('3 starred');
    await expect(storage).toContainText(
      '["component:default/shop-api","component:default/invoice-worker","group:default/team-web"]',
    );

    // The catalog plugin reads the same API: its filter counts the starred components.
    await navigate(app, 'Catalog');
    const starred = app.getByRole('menuitem', { name: /Starred/ });
    await expect(starred).toContainText('2');
    await starred.click();
    await expect(app.getByRole('link', { name: 'Invoice worker' })).toBeVisible();
    await expect(app.getByRole('link', { name: 'Shop frontend' })).toBeHidden();

    await navigate(app, 'Stars');
    await expect(count).toHaveText('3 starred');
    await app.getByRole('button', { name: 'Remove all stars' }).click();
    await expect(count).toHaveText('0 starred');
    await expect(storage).toContainText('[]');
    await expect(app.getByRole('button', { name: 'Remove all stars' })).toBeDisabled();

    // The stars are in the storage API of the app, which is not the one of the browser.
    const keys = await page.evaluate(() => Object.keys(window.localStorage));
    expect(keys.filter((key) => key.toLowerCase().includes('starred'))).toEqual([]);
  });
});
