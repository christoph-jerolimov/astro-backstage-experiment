import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'discovery-api';

test.describe('DiscoveryApi', () => {
  testPost(POST, { ref: 'coreApis.discovery', id: 'core.discovery' });

  test('finds the base URLs with the default, the config and a module', async ({ page }) => {
    const app = await openApp(page, POST, 'Discovery API app');
    // The apps of the blog have the address of the blog as `backend.baseUrl`.
    const { origin } = new URL(page.url());
    const baseUrls = app.getByRole('list', { name: 'Base URLs' }).getByRole('listitem');
    const forecast = app.getByRole('status', { name: 'Forecast' });
    const choose = async (name: string) => {
      await page.getByRole('group', { name: 'Discovery' }).getByRole('button', { name }).click();
      await expect(app.locator('h1, article').first()).toBeVisible();
    };

    await expect(baseUrls).toHaveText([
      `catalog: ${origin}/api/catalog`,
      `search: ${origin}/api/search`,
      `techdocs: ${origin}/api/techdocs`,
      `weather: ${origin}/api/weather`,
      `proxy: ${origin}/api/proxy`,
    ]);
    await app.getByRole('button', { name: 'Load the forecast' }).click();
    await expect(forecast).toHaveText(`Rain in Hamburg, says ${origin}/api/weather/forecast`);

    await choose('discovery.endpoints');
    await expect(page.getByLabel('app-config.yaml')).toContainText('external: https://search');
    await expect(baseUrls).toHaveText([
      'catalog: https://catalog.example.com/api/catalog',
      'search: https://search.example.com/api/search',
      'techdocs: https://eu.example.com/api/techdocs',
      'weather: https://eu.example.com/api/weather',
      `proxy: ${origin}/api/proxy`,
    ]);
    await app.getByRole('button', { name: 'Load the forecast' }).click();
    await expect(forecast).toHaveText(
      'Rain in Hamburg, says https://eu.example.com/api/weather/forecast',
    );
    await app.getByRole('button', { name: 'Get the base URL' }).click();
    await expect(app.getByRole('status', { name: 'Base URL' })).toHaveText(
      `${origin}/api/scaffolder`,
    );

    await choose('A module');
    await expect(baseUrls.first()).toHaveText('catalog: https://gateway.example.com/catalog/v1');
    await app.getByRole('button', { name: 'Load the forecast' }).click();
    await expect(forecast).toHaveText(
      'Rain in Hamburg, says https://gateway.example.com/weather/v1/forecast',
    );
    await app.getByRole('textbox', { name: 'Plugin ID' }).fill('no such plugin');
    await app.getByRole('button', { name: 'Get the base URL' }).click();
    await expect(app.getByRole('status', { name: 'Base URL' })).toHaveText(
      'https://gateway.example.com/no%20such%20plugin/v1',
    );
  });
});
