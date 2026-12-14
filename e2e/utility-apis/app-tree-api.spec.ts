import { expect, test } from '@playwright/test';
import { nav, navigate, openApp, testPost } from './helpers';

const POST = 'app-tree-api';

test.describe('AppTreeApi', () => {
  testPost(POST, { ref: 'coreApis.appTree', id: 'core.app-tree' });

  test('lists the extensions of a plugin with their state, and finds them by path', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'App tree API app');

    await expect(app.getByRole('status').first()).toContainText(
      '2 are disabled. Without a parent: entity-card:notes/notes.',
    );
    const extensions = app.getByRole('list', { name: 'Extensions' }).getByRole('listitem');
    await expect(extensions).toHaveText([
      /^page:notesactive, attached to app\/routes · routes, 2 attached to it, puts out .*core\.title/,
      /^sub-page:notes\/recentactive, attached to page:notes · pages/,
      /^sub-page:notes\/archiveactive, attached to page:notes · pages/,
      /^page:notes\/trashdisabled, attached to app\/routes · routes$/,
      /^entity-card:notes\/notesinactive, attached to entity-content:catalog\/overview · cards$/,
    ]);

    await app.getByRole('button', { name: /Plugin/ }).click();
    await page.getByRole('option', { name: 'app', exact: true }).click();
    await expect(extensions.filter({ hasText: /^app\/routesactive/ })).toHaveCount(1);
    await expect(extensions.filter({ hasText: /^sign-in-page:appdisabled/ })).toHaveCount(1);

    const found = app.getByRole('status', { name: 'Extensions of the path' });
    const find = async (path: string) => {
      await app.getByRole('textbox', { name: 'Path' }).fill(path);
      await app.getByRole('button', { name: 'Find the extensions' }).click();
    };
    await app.getByRole('button', { name: 'Find the extensions' }).click();
    await expect(found).toHaveText('page:notes → sub-page:notes/archive');
    await find('/trash');
    await expect(found).toHaveText('No extension has this path.');
    await find('/');
    await expect(found).toHaveText('page:inspector');
  });

  test('the plugin that the tree describes is a part of the app', async ({ page }) => {
    const app = await openApp(page, POST, 'App tree API app');
    await navigate(app, 'Notes');
    await expect(app.getByText('Buy milk. Call the plumber.')).toBeVisible();
    await expect(nav(app).getByRole('link')).toHaveText(['Tree', 'Notes']);
  });
});
