import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'icons-api';
const TITLE = 'Icons API app';

test.describe('IconsApi', () => {
  testPost(POST, { ref: 'coreApis.icons', id: 'core.icons.v2' });

  test('looks up a key with a fallback, and searches the keys', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);
    const found = app.getByRole('status', { name: 'Icon of the key' });
    const key = app.getByRole('textbox', { name: 'Key', exact: true });

    await expect(found).toContainText('The app has an icon with the key kind:component.');
    await expect(found.locator('svg')).toHaveCount(1);

    // An icon of the bundle of the app.
    await key.fill('web');
    await expect(found).toContainText('The app has an icon with the key web.');
    await key.fill('Web');
    await expect(found).toContainText('No icon has the key Web. This is the icon of help.');
    await key.fill('pager');
    await expect(found).toContainText('No icon has the key pager.');
    await expect(found.locator('svg')).toHaveCount(1);

    const count = app.getByRole('status', { name: 'Number of icons' });
    const icons = app.getByRole('list', { name: 'Icons' }).getByRole('listitem');
    await expect(count).toHaveText('9 of 28 icons');
    await expect(icons).toHaveCount(9);
    await expect(icons.first()).toHaveText('kind:api');

    const text = app.getByRole('textbox', { name: 'Keys with the text' });
    await text.fill('');
    await expect(count).toHaveText('28 of 28 icons');
    await expect(icons.filter({ hasText: /^(web|runbook)$/ })).toHaveCount(2);
    await text.fill('RUN');
    await expect(icons).toHaveText(['runbook']);
  });

  test('the catalog plugin shows the icon that an entity names', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);
    await navigate(app, 'Catalog');
    await app.getByRole('link', { name: 'Shop frontend' }).click();

    const shop = app.getByRole('link', { name: /^Shop\s*, Opens in a new window/ });
    await expect(shop).toBeVisible();
    // The card has the icon next to the link. The icons of the bundle are from Remix Icon,
    // the fallback of the card for a key without an icon is not.
    await expect(shop.locator('xpath=../..').locator('svg.remixicon')).toHaveCount(1);
  });
});
