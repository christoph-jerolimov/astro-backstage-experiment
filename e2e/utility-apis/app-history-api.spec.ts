import { expect, test, type Locator } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'app-history-api';

test.describe('AppHistoryApi', () => {
  testPost(POST, { ref: 'coreApis.appHistory', id: 'core.app-history' });

  test('reads the snapshot, navigates and logs every navigation', async ({ page }) => {
    const app = await openApp(page, POST, 'App history API app');
    const row = (name: string): Locator =>
      app.getByRole('table', { name: 'Snapshot' }).getByRole('row', { name });
    const lines = app.getByRole('list', { name: 'Navigations' }).getByRole('listitem');
    const press = (name: string) => app.getByRole('button', { name, exact: true }).click();
    const target = app.getByRole('textbox', { name: 'Target' });

    await expect(row('location.pathname')).toContainText('/');
    await expect(row('action')).toContainText('undefined');
    await expect(row('entry')).toContainText('key memory-0, index 0');
    await expect(row('length')).toContainText('1');
    await expect(lines).toHaveText(['START /']);

    // A push shows the page at the new path, with a state.
    await press('Push');
    await expect(app.getByRole('status')).toHaveText('Floor 2 of /rooms');
    await expect(row('location.search')).toContainText('?floor=2');
    await expect(row('location.state')).toContainText('{"from":"Push"}');
    await expect(row('action')).toContainText('PUSH');
    await expect(row('entry')).toContainText('key memory-1, index 1');
    await expect(row('length')).toContainText('2');

    // Back and forward move along the entries, the keys stay.
    await press('Back');
    await expect(row('action')).toContainText('POP');
    await expect(row('entry')).toContainText('key memory-0, index 0');
    await expect(row('length')).toContainText('2');
    await press('Forward');
    await expect(row('entry')).toContainText('key memory-1, index 1');

    // A hash as target keeps the path and drops the query, a replacement keeps the entry.
    await target.fill('#map');
    await press('Replace');
    await expect(row('location.hash')).toContainText('#map');
    await expect(row('location.pathname')).toContainText('/rooms');
    await expect(app.getByRole('status')).toHaveText('Floor 1 of /rooms');
    await expect(row('entry')).toContainText('key memory-1, index 1');
    await expect(row('length')).toContainText('2');

    await target.fill('rooms');
    await press('Push');
    await expect(app.getByRole('alert')).toContainText("Relative navigation target 'rooms'");

    // The hooks and the links of the app use the same history.
    await press('Go up');
    await expect(app.getByRole('status')).toHaveText('Floor 2 of /rooms');
    await navigate(app, 'Start');
    await expect(lines).toHaveText([
      'START /',
      'PUSH /rooms?floor=2',
      'POP /',
      'POP /rooms?floor=2',
      'REPLACE /rooms#map',
      'PUSH /rooms?floor=2',
      'PUSH /',
    ]);
  });
});
