import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'plugin-header-actions-api';

test.describe('PluginHeaderActionsApi', () => {
  testPost(POST, {
    ref: 'coreApis.internal.pluginHeaderActions',
    id: 'core.plugin-header-actions',
  });

  test('returns the actions of a plugin to a page of another plugin', async ({ page }) => {
    const app = await openApp(page, POST, 'Plugin header actions API app');

    // The page of the builds plugin gets the actions from `PageBlueprint`.
    await expect(app.getByRole('button', { name: 'Trigger build' })).toBeVisible();
    await expect(app.getByRole('button', { name: 'Cancel running builds' })).toBeDisabled();
    await expect(app.getByRole('list', { name: 'Builds' }).getByRole('listitem')).toHaveCount(2);

    await navigate(app, 'Actions');
    const builds = app.getByRole('group', { name: 'Actions of builds' });
    await expect(builds).toContainText('builds: 2 actions');
    await expect(app.getByRole('group', { name: 'Actions of actions' })).toHaveText(
      'actions: 0 actions',
    );
    await expect(app.getByRole('group', { name: 'Actions of app' })).toHaveText('app: 0 actions');
    // The only actions of the page are the ones that it renders itself.
    await expect(app.getByRole('button')).toHaveCount(2);

    await expect(app.getByRole('status')).toHaveText('The builds plugin has 2 builds.');
    await builds.getByRole('button', { name: 'Trigger build' }).click();
    await expect(app.getByRole('status')).toHaveText('The builds plugin has 3 builds.');
    await builds.getByRole('button', { name: 'Cancel running builds' }).click();
    await expect(builds.getByRole('button', { name: 'Cancel running builds' })).toBeDisabled();

    await navigate(app, 'Builds');
    await expect(app.getByRole('list', { name: 'Builds' }).getByRole('listitem')).toHaveText([
      'Build #3 cancelled',
      'Build #2 succeeded',
      'Build #1 succeeded',
    ]);
  });
});
