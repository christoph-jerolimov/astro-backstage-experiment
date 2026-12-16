import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'config-api';

test.describe('ConfigApi', () => {
  testPost(POST, { ref: 'coreApis.config', id: 'core.config' });

  test('reads required and optional values, and reports missing keys and wrong types', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Config API app');

    await expect(app.getByRole('status').first()).toHaveText(
      'Corner shop has 12 tables and takes EUR.',
    );
    await expect(app.getByRole('list', { name: 'Products' }).getByRole('listitem')).toHaveText([
      'Espresso: 2.40 EUR',
      'Flat white: 3.80 EUR',
      'Cinnamon bun: 3.20 EUR (sold out)',
    ]);

    const result = app.getByRole('status', { name: 'Result' });
    const read = async (method: string, key: string) => {
      await app.getByRole('button', { name: /Method/ }).click();
      await page.getByRole('option', { name: method, exact: true }).click();
      await app.getByRole('textbox', { name: 'Key' }).fill(key);
      await app.getByRole('button', { name: 'Read' }).click();
    };

    await app.getByRole('button', { name: 'Read' }).click();
    await expect(result).toHaveText('"Corner shop"');

    await read('getNumber', 'shop.name');
    await expect(app.getByRole('alert')).toContainText(
      "Unable to convert config value for key 'shop.name' in 'app-config.yaml' to a number",
    );

    await read('getString', 'shop.owner');
    await expect(app.getByRole('alert')).toContainText(
      "Missing required config value at 'shop.owner'",
    );
    await read('getOptionalString', 'shop.owner');
    await expect(result).toHaveText('undefined');

    await read('keys', 'shop');
    await expect(result).toHaveText('["name","tables","products"]');
    await read('getString', 'app.title');
    await expect(result).toHaveText('"Config API app"');
  });
});
