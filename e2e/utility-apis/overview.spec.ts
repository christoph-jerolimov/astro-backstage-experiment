import { readdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { OVERVIEW } from './helpers';

// Every post about a utility API has a file with tests next to this one.
const API_POSTS = readdirSync(new URL('.', import.meta.url))
  .filter((file) => file.endsWith('.spec.ts') && file !== 'overview.spec.ts')
  .map((file) => file.replace('.spec.ts', ''));

// The posts that the text of the overview links to, next to the posts of the APIs.
const OTHER_POSTS = [
  'api-blueprint',
  'developing-plugins',
  'addon-blueprint',
  'conditional-extensions',
];

test.describe('overview of the utility APIs', () => {
  test('links the post of every API, and has no post without tests', async ({ page }) => {
    await page.goto(`/blog/${OVERVIEW}/`);

    const hrefs = await page
      .locator('article a[href^="../"]')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
    expect([...new Set(hrefs)].sort()).toEqual(
      [...OTHER_POSTS, ...API_POSTS].map((post) => `../${post}/`).sort(),
    );

    await page.getByRole('link', { name: 'ConfigApi', exact: true }).click();
    await expect(page).toHaveURL(/\/blog\/config-api\/$/);
    await expect(page.getByRole('heading', { level: 1 }).first()).toContainText('ConfigApi');
  });

  test('links the API docs, the source and the documentation of an API', async ({ page }) => {
    await page.goto(`/blog/${OVERVIEW}/`);
    const row = page.getByRole('row').filter({ hasText: 'coreApis.dialog' });

    await expect(row).toContainText('core.dialog.v2');
    await expect(row.getByRole('link', { name: 'API docs of DialogApi' })).toHaveAttribute(
      'href',
      'https://backstage.io/api/stable/interfaces/_backstage_frontend-plugin-api.index.DialogApi.html',
    );
    await expect(row.getByRole('link', { name: 'Source of DialogApi' })).toHaveAttribute(
      'href',
      'https://github.com/backstage/backstage/blob/master/packages/frontend-plugin-api/src/apis/definitions/DialogApi.ts',
    );
    // The dialog API has no page in the documentation, the config API has one.
    await expect(row.getByRole('link', { name: /^Documentation/ })).toHaveCount(0);
    await expect(
      page
        .getByRole('row')
        .filter({ hasText: 'coreApis.config' })
        .getByRole('link', { name: 'Documentation: Reading Backstage Configuration' }),
    ).toHaveAttribute('href', 'https://backstage.io/docs/conf/reading');
  });
});
