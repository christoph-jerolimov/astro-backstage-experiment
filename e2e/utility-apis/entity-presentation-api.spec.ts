import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'entity-presentation-api';

test.describe('EntityPresentationApi', () => {
  testPost(POST, {
    ref: 'entityPresentationApiRef',
    id: 'plugin.catalog.entity-presentation',
  });

  test('shows the titles from the catalog, first the snapshot and then the update', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Entity presentation app');
    const entities = app.getByRole('list', { name: 'Entities' });
    const titles = app.getByRole('list', { name: 'Titles' }).getByRole('listitem');

    const shopApi = entities.getByRole('listitem', { name: 'component:default/shop-api' });
    await expect(shopApi).toContainText('EntityDisplayName: Shop API');
    await expect(shopApi).toContainText(
      'useEntityPresentation: Shop API (component:default/shop-api | service | Products, carts and orders.)',
    );
    await expect(
      entities.getByRole('listitem', { name: 'group:default/team-backend' }),
    ).toContainText('useEntityPresentation: Team Backend (group:default/team-backend | team)');
    // The catalog has no such user, the name comes from the ref.
    await expect(entities.getByRole('listitem', { name: 'user:default/ada' })).toContainText(
      'useEntityPresentation: ada (user:default/ada)',
    );

    await expect(titles).toHaveText(['snapshot: team-web', 'update$: Team Web']);
    // The API keeps the entity for a while: the next snapshot has the title at once.
    await app.getByRole('button', { name: 'Ask again' }).click();
    await expect(titles).toHaveText([
      'snapshot: team-web',
      'update$: Team Web',
      'snapshot: Team Web',
    ]);

    await shopApi.getByRole('link', { name: 'Shop API' }).click();
    await expect(app.getByRole('heading', { name: 'Shop API' }).first()).toBeVisible();
  });

  test('a module replaces the API and changes the names in the whole app', async ({ page }) => {
    const app = await openApp(page, POST, 'Shop presentation app');
    const entities = app.getByRole('list', { name: 'Entities' });

    const shopApi = entities.getByRole('listitem', { name: 'component:default/shop-api' });
    await expect(shopApi).toContainText(
      'useEntityPresentation: Shop API (service) (Products, carts and orders.)',
    );
    await expect(shopApi.getByRole('link', { name: 'Shop API (service)' })).toBeVisible();
    await expect(
      entities.getByRole('listitem', { name: 'group:default/team-backend' }),
    ).toContainText('EntityDisplayName: Backend');
    await expect(entities.getByRole('listitem', { name: 'user:default/ada' })).toContainText(
      'EntityDisplayName: ada (unknown)',
    );
    await expect(app.getByRole('list', { name: 'Titles' }).getByRole('listitem')).toHaveText([
      'snapshot: team-web …',
      'update$: Web',
    ]);

    // The catalog plugin shows the owner of a component with the same API.
    await shopApi.getByRole('link', { name: 'Shop API (service)' }).click();
    await expect(app.getByRole('link', { name: 'Backend', exact: true }).first()).toBeVisible();
  });
});
