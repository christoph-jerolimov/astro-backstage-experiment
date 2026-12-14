import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'feature-flags-api';

test.describe('FeatureFlagsApi', () => {
  testPost(POST, { ref: 'coreApis.featureFlags', id: 'core.featureflags' });

  test('lists the flags of the plugins, saves them and registers one more', async ({ page }) => {
    const app = await openApp(page, POST, 'Feature flags API app');
    const greeting = app.getByRole('status', { name: 'Greeting' });
    const flags = app.getByRole('group', { name: 'Registered flags' }).getByRole('switch');
    const flag = (name: string) => app.getByRole('switch', { name: new RegExp(`^${name},`) });

    // The input of a switch is hidden, a reader clicks its label.
    const toggle = (name: string) => app.getByText(new RegExp(`^${name},`)).click();

    await expect(greeting).toHaveText('Welcome to the labs.');
    await expect(flags).toHaveCount(3);
    await expect(flag('labs-greeting')).toHaveAccessibleName(
      'labs-greeting, of labs: A friendly greeting',
    );
    await expect(flag('reports-export')).toHaveAccessibleName(
      'reports-export, of reports: no description',
    );

    // A switch saves with `merge`, the other flag stays on.
    await toggle('labs-greeting');
    await expect(greeting).toHaveText('Good to see you in the labs!');
    await toggle('labs-stats');
    await expect(greeting).toHaveText(
      'Good to see you in the labs! Three experiments run right now.',
    );

    await app.getByRole('button', { name: 'Only the greeting' }).click();
    await expect(greeting).toHaveText('Good to see you in the labs!');
    await expect(flag('labs-stats')).not.toBeChecked();
    await expect(flag('labs-greeting')).toBeChecked();

    await app.getByRole('button', { name: 'All off' }).click();
    await expect(greeting).toHaveText('Welcome to the labs.');
    await expect(flag('labs-greeting')).not.toBeChecked();

    await app.getByRole('button', { name: 'Register' }).click();
    await expect(flags).toHaveCount(4);
    await expect(flag('labs-beta')).toHaveAccessibleName('labs-beta, of labs: From the form');

    const name = app.getByRole('textbox', { name: 'Name of a flag' });
    await name.fill('ab');
    await app.getByRole('button', { name: 'Register' }).click();
    await expect(app.getByRole('alert')).toContainText('must have 3 to 150 characters');
    await name.fill('Labs_Beta');
    await app.getByRole('button', { name: 'Register' }).click();
    await expect(app.getByRole('alert')).toContainText('must start with a lowercase letter');
    await expect(flags).toHaveCount(4);
  });

  test('leaves nothing in the local storage', async ({ page }) => {
    const app = await openApp(page, POST, 'Feature flags API app');
    await app.getByText(/^labs-greeting,/).click();
    await expect(app.getByRole('status', { name: 'Greeting' })).toHaveText(
      'Good to see you in the labs!',
    );
    expect(await page.evaluate(() => window.localStorage.getItem('featureFlags'))).toBeNull();
  });
});
