import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'scaffolder-api';

test.describe('ScaffolderApi', () => {
  testPost(POST, { ref: 'scaffolderApiRef', id: 'plugin.scaffolder.service' });

  test('reads the form of a template, runs it and follows the task', async ({ page }) => {
    const app = await openApp(page, POST, 'Scaffolder API app');
    const task = app.getByRole('status', { name: 'Task' });
    const log = app.getByRole('list', { name: 'Log' }).getByRole('listitem');
    const tasks = app.getByRole('list', { name: 'Tasks' }).getByRole('listitem');

    await expect(
      app.getByRole('heading', { name: 'getTemplateParameterSchema: New service' }),
    ).toBeVisible();
    await expect(app.getByRole('textbox', { name: 'Name' })).toHaveValue('shop-orders');
    await expect(app.getByRole('textbox', { name: 'Owner' })).toHaveValue('team-backend');
    await expect(app.getByRole('list', { name: 'Actions' }).getByRole('listitem')).toHaveText([
      'debug:log: Writes a message to the log of the task.',
      'shop:reserve-name: Fails when a service with the name exists.',
    ]);
    await expect(app.getByText('No task yet.')).toBeVisible();

    await app.getByRole('button', { name: 'Run the template' }).click();
    await expect(task).toHaveText('task-1: completed, 3 steps');
    await expect(log).toHaveCount(10);
    await expect(log.nth(1)).toHaveText('2 log reserve info: Reserved the name shop-orders');
    await expect(log.nth(4)).toHaveText('5 log hello info: Hello shop-orders of team-backend');
    await expect(log.nth(7)).toContainText('publish:github would run with');
    await expect(log.last()).toHaveText('10 completion Run completed with status: completed');
    await expect(app.getByRole('link', { name: 'Repository' })).toHaveAttribute(
      'href',
      'https://github.com/example/shop-orders',
    );
    await expect(tasks).toHaveText([
      'task-1: completed, template:default/new-service with {"name":"shop-orders","owner":"team-backend"}',
    ]);

    // A name that is taken: the action throws, the task fails.
    await app.getByRole('textbox', { name: 'Name' }).fill('shop-api');
    await app.getByRole('button', { name: 'Run the template' }).click();
    await expect(task).toHaveText('task-2: failed, 3 steps');
    await expect(log.nth(1)).toHaveText('2 log reserve error: The name shop-api is taken');
    await expect(log.last()).toHaveText('3 completion Run completed with status: failed');
    await expect(app.getByRole('link', { name: 'Repository' })).toHaveCount(0);
    await expect(tasks).toHaveCount(2);
  });

  test('lists the tasks of the scaffolder plugin too', async ({ page }) => {
    const app = await openApp(page, POST, 'Scaffolder API app');

    await navigate(app, 'Create');
    await app.getByRole('button', { name: 'Choose' }).click();
    await app.getByRole('button', { name: 'Review' }).click();
    await app.getByRole('button', { name: 'Create' }).click();
    await expect(app.getByRole('link', { name: 'Repository' })).toBeVisible();

    await navigate(app, 'Runner');
    await expect(app.getByRole('list', { name: 'Tasks' }).getByRole('listitem')).toHaveText([
      /task-1: completed, template:default\/new-service/,
    ]);
  });
});
