import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'permission-api';

test.describe('PermissionApi', () => {
  testPost(POST, { ref: 'permissionApiRef', id: 'plugin.permission.api' });

  test('answers the hook, the component and a direct call, and lists the calls', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Permission API app');
    const calls = app.getByRole('list', { name: 'Calls of authorize' }).getByRole('listitem');
    const decision = app.getByRole('status', { name: 'Decision' });
    const authorize = async (permission: string, resourceRef: string) => {
      await app.getByRole('button', { name: /Permission/ }).click();
      await page.getByRole('option', { name: permission, exact: true }).click();
      await app.getByRole('textbox', { name: 'Resource ref' }).fill(resourceRef);
      await app.getByRole('button', { name: 'Authorize' }).click();
    };

    // The hooks of the page asked once for every button.
    await expect(calls).toHaveText([
      'report.delete for report:q3: ALLOW',
      'report.delete for report:q4: DENY',
      'report.create: DENY',
    ]);
    await expect(app.getByRole('button', { name: 'Delete Third quarter' })).toBeEnabled();
    await expect(app.getByRole('button', { name: 'Delete Fourth quarter' })).toBeDisabled();
    await expect(app.getByText('You may not create reports.')).toBeVisible();
    await expect(app.getByRole('button', { name: 'New report' })).toHaveCount(0);

    await app.getByRole('button', { name: 'Authorize' }).click();
    await expect(decision).toHaveText('{"result":"DENY"}');
    await expect(calls).toHaveCount(4);

    await authorize('report.delete', 'report:q3');
    await expect(decision).toHaveText('{"result":"ALLOW"}');
    await authorize('report.read', '');
    await expect(decision).toHaveText('{"result":"ALLOW"}');
    await expect(calls.last()).toHaveText('report.read: ALLOW');

    await authorize('report.delete', '');
    await expect(app.getByRole('alert')).toContainText(
      'The permission report.delete needs a resourceRef',
    );
    await expect(calls.last()).toHaveText('report.delete: rejected');

    await app.getByRole('button', { name: 'Delete Third quarter' }).click();
    await expect(app.getByRole('list', { name: 'Reports' })).toContainText('deleted');
  });
});
