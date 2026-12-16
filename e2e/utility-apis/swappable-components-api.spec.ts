import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'swappable-components-api';

test.describe('SwappableComponentsApi', () => {
  testPost(POST, { ref: 'coreApis.internal.swappableComponents', id: 'core.swappable-components' });

  test('returns the default component, the replacement of the app and the components of the framework', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Swappable components API app');
    const byPlugin = app.getByRole('group', { name: 'Rendered by the plugin' });
    const byApi = app.getByRole('group', { name: 'Rendered with the API' });

    await expect(byPlugin.getByRole('paragraph')).toHaveText('2.40 EUR');
    await expect(byApi.getByRole('paragraph')).toHaveText('2.40 EUR');
    await expect(
      app.getByRole('list', { name: 'Swappable components' }).getByRole('listitem'),
    ).toHaveText([
      'PriceTag: bakery.price-tag, the same function',
      'Progress: core-progress, the same function',
      'ErrorDisplay: core-error-display, the same function',
      'NotFoundErrorPage: core-not-found-error-page, the same function',
      'PageLayout: core.page-layout, the same function',
    ]);

    await page.getByRole('button', { name: 'Replaced by the app' }).click();
    await expect(byPlugin.getByRole('paragraph')).toHaveText('Only 2.40 EUR');
    await expect(byApi.getByRole('paragraph')).toHaveText('Only 2.40 EUR');

    const choose = async (name: string) => {
      await app.getByRole('button', { name: /Component from getComponent/ }).click();
      await page.getByRole('option', { name, exact: true }).click();
    };
    await choose('ErrorDisplay');
    await expect(byApi).toContainText('Error in bakery');
    await expect(byApi).toContainText('The oven is cold');
    await choose('Progress');
    await expect(byApi.getByRole('progressbar')).toBeVisible();
  });
});
