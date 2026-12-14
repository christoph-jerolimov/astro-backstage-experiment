import { expect, test, type Locator, type Page } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'api-docs-config-api';
const TITLE = 'API widgets app';

test.describe('ApiDocsConfig', () => {
  testPost(POST, { ref: 'apiDocsConfigRef', id: 'plugin.api-docs.config' });

  const widgets = (app: Locator) => app.getByRole('table', { name: 'Widgets of the APIs' });
  const definition = (app: Locator) => app.getByRole('region', { name: 'Definition' });

  /** A button above the app starts it again with another config API. */
  async function choose(page: Page, name: string): Promise<Locator> {
    await page
      .getByRole('group', { name: 'API docs config API' })
      .getByRole('button', { name })
      .click();
    const app = page.locator(`[data-backstage-app="${TITLE}"]`);
    await expect(widgets(app)).toBeVisible();
    return app;
  }

  /** Opens the tab with the definition of the Order events, on its entity page. */
  async function openDefinition(app: Locator) {
    await navigate(app, 'APIs');
    await app.getByRole('link', { name: 'Order events' }).click();
    await app.getByRole('link', { name: 'Definition' }).click();
  }

  test('the API of the plugin has no widget for the type events', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);

    await expect(widgets(app).getByRole('row', { name: 'Orders API' })).toContainText(
      'openapiOpenAPIyaml',
    );
    await expect(widgets(app).getByRole('row', { name: 'Payments API' })).toContainText(
      'grpcgRPCNot set',
    );
    await expect(widgets(app).getByRole('row', { name: 'Order events' })).toContainText(
      'eventsNo widget',
    );

    await app.getByRole('button', { name: 'Show Order events' }).click();
    await expect(definition(app)).toContainText('order.paid: The payment of an order arrived.');
    await expect(definition(app).getByRole('list', { name: 'Events' })).toHaveCount(0);

    await openDefinition(app);
    await expect(app.getByRole('tab', { name: 'events', exact: true })).toBeVisible();
    await expect(app.getByRole('tab', { name: 'Raw' })).toHaveCount(0);
  });

  test('the API of the module renders the events with its widget', async ({ page }) => {
    await openApp(page, POST, TITLE);
    const app = await choose(page, 'The API of the module');

    await expect(widgets(app).getByRole('row', { name: 'Order events' })).toContainText(
      'eventsEventsyaml',
    );
    // The widgets of the plugin are still there.
    await expect(widgets(app).getByRole('row', { name: 'Orders API' })).toContainText('OpenAPI');

    await app.getByRole('button', { name: 'Show Order events' }).click();
    await expect(definition(app).getByRole('listitem')).toHaveText([
      'order.createdA customer placed an order.',
      'order.paidThe payment of an order arrived.',
      'order.shippedThe parcel of an order left the warehouse.',
    ]);

    await openDefinition(app);
    await expect(app.getByRole('tab', { name: 'Events', exact: true })).toBeVisible();
    await expect(app.getByRole('list', { name: 'Events' }).getByRole('listitem')).toHaveCount(3);
    await app.getByRole('tab', { name: 'Raw' }).click();
    await expect(app.getByText('order.shipped: The parcel')).toBeVisible();
  });
});
