import { expect, test } from '@playwright/test';
import { backstageAppsLoaded } from '../helpers';
import { navigate, openApp, OVERVIEW } from './helpers';

const POST = 'dev-tools-api';
const SOURCE =
  'https://github.com/backstage/backstage/blob/master/plugins/devtools/src/api/DevToolsApi.ts';

test.describe('DevToolsApi', () => {
  // What `testPost` of the helpers tests, without the link to the API docs: the plugin does
  // not export the API, and backstage.io has no page for it. The first link is the source.
  test(`${POST} loads without errors and links back to the overview`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (message) => {
      // The blog has no favicon, the browser logs the failed request as an error.
      const isFavicon = message.location().url.endsWith('/favicon.ico');
      if (message.type() === 'error' && !isFavicon) errors.push(message.text());
    });

    await page.goto(`/blog/${POST}/`);
    await backstageAppsLoaded(page);
    await expect(page.locator('pre.astro-code').first()).toBeVisible();
    expect(errors).toEqual([]);

    const table = page.getByRole('table', { name: 'Facts about the API' });
    await expect(table).toContainText('devToolsApiRef');
    await expect(table).toContainText('plugin.devtools.service');
    await expect(table.getByRole('link').first()).toHaveAttribute('href', SOURCE);

    await page
      .getByRole('article')
      .getByRole('link', { name: 'the utility APIs of Backstage' })
      .click();
    await expect(page).toHaveURL(new RegExp(`/blog/${OVERVIEW}/$`));
  });

  test('reads the backend from memory, on the own page and on the DevTools page', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'DevTools API app');

    await expect(app.getByRole('status', { name: 'Backend' })).toHaveText(
      'Backstage 1.52.0 runs on Node.js v22.14.0, with 5 Backstage packages.',
    );
    await expect(app.getByRole('status', { name: 'External dependencies' })).toHaveText(
      '1 of 2 external dependencies are unhealthy: Old LDAP server',
    );
    const tasks = app.getByRole('list', { name: 'Scheduled tasks of the catalog' });
    await expect(tasks.getByRole('listitem')).toContainText([
      'refresh-locations: idle',
      'import-users: idle',
    ]);

    await tasks.getByRole('button', { name: 'Run import-users' }).click();
    await expect(tasks.getByRole('listitem')).toContainText([
      'refresh-locations: idle',
      'import-users: running',
    ]);

    // The pages of the DevTools plugin read the same API.
    await navigate(app, 'DevTools');
    await expect(app.getByText('v22.14.0')).toBeVisible();
    await expect(
      app.getByRole('cell', { name: '@backstage/plugin-catalog-backend' }),
    ).toBeVisible();

    await app.getByRole('tab', { name: 'Config' }).click();
    await expect(app.getByText('"<secret>"')).toBeVisible();

    await app.getByRole('tab', { name: 'Scheduled Tasks' }).click();
    await expect(app.getByRole('heading', { name: 'Scheduled Tasks (catalog)' })).toBeVisible();
    const importUsers = app.getByRole('row').filter({ hasText: 'import-users' });
    await expect(importUsers).toContainText('Running');
    await expect(app.getByRole('row').filter({ hasText: 'refresh-locations' })).toContainText(
      'Idle',
    );

    await app.getByRole('tab', { name: 'External Dependencies' }).click();
    await expect(app.getByRole('row').filter({ hasText: 'Old LDAP server' })).toContainText(
      'ldap.internal - Unknown',
    );

    await navigate(app, 'Status');
    await tasks.getByRole('button', { name: 'Cancel import-users' }).click();
    await expect(tasks.getByRole('listitem').last()).toContainText('import-users: idle');
  });
});
