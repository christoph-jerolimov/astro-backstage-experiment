import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'plugin-wrapper-api';

test.describe('PluginWrapperApi', () => {
  testPost(POST, { ref: 'coreApis.internal.pluginWrapper', id: 'core.plugin-wrapper' });

  test('returns the wrapper of a plugin, which shares its state with the pages of the plugin', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Plugin wrapper API app');
    const counter = app.getByRole('status', { name: 'Counter' });
    const addOne = app.getByRole('button', { name: 'Add one' });

    // The page of the counter plugin has the wrapper from its `ExtensionBoundary`.
    await expect(counter).toHaveText('The count is 0.');
    await addOne.click();
    await expect(counter).toHaveText('The count is 1.');

    await navigate(app, 'Lab');
    await expect(
      app.getByRole('list', { name: 'Plugin wrappers' }).getByRole('listitem'),
    ).toHaveText(['counter: a component', 'lab: undefined', 'app: undefined']);
    await expect(counter).toHaveText('No counter: the panel is outside of the wrapper.');
    await expect(addOne).toHaveCount(0);

    // The label of the switch is what a reader clicks, the input itself is hidden.
    await app.getByText('Use the wrapper of the counter plugin').click();
    await expect(counter).toHaveText('The count is 1.');
    await addOne.click();
    await addOne.click();
    await expect(counter).toHaveText('The count is 3.');

    await navigate(app, 'Counter');
    await expect(counter).toHaveText('The count is 3.');
  });
});
