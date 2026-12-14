import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'dev-tools-api';

test.describe('DevToolsApi', () => {
  testPost(POST, { ref: 'devToolsApiRef', id: 'plugin.devtools.service' });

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
