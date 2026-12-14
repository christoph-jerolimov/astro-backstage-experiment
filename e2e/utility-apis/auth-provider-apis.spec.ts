import { expect, test } from '@playwright/test';
import { navigate, openApp, testPost } from './helpers';

const POST = 'auth-provider-apis';

test.describe('The APIs of the auth providers', () => {
  // The post has eleven refs. The table with the facts has their types, a second table the refs.
  testPost(POST, { ref: 'OAuthApi', id: '@backstage/frontend-plugin-api' });

  test('lists the refs of all providers', async ({ page }) => {
    await page.goto(`/blog/${POST}/`);
    const refs = page.getByRole('table', { name: 'API refs' });
    await expect(refs.getByRole('row')).toHaveCount(12);
    await expect(refs).toContainText('githubAuthApiRef');
    await expect(refs).toContainText('core.auth.github');
  });

  test('asks the user to log in, gets tokens, a profile and an identity, and signs out', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'Auth provider APIs app');
    const state = app.getByRole('status', { name: 'Session state' });
    const result = app.getByRole('status', { name: 'Result' });
    // The app renders its login dialog at the end of the page.
    const dialog = page.getByRole('dialog', { name: 'Login Required' });
    // The switch itself is hidden, its label takes the click.
    const optional = app.getByText(/^Optional/);
    const press = (name: string) => app.getByRole('button', { name, exact: true }).click();

    await expect(state).toHaveText('sessionState$(): SignedOut');

    // An optional request doesn't ask, and has an empty answer.
    await optional.click();
    await press('Get access token');
    await expect(result).toHaveText('""');
    await press('Get profile');
    await expect(result).toHaveText('undefined');
    await expect(dialog).toBeHidden();
    await optional.click();

    await press('Get access token');
    await expect(dialog).toContainText('GitHub');
    await dialog.getByRole('button', { name: 'Log in' }).click();
    await expect(result).toHaveText('"github-access-token (read:user repo)"');
    await expect(state).toHaveText('sessionState$(): SignedIn');

    // The session has the scope now, the next call needs no dialog.
    await press('Get profile');
    await expect(result).toContainText('"displayName": "grace-h"');
    await press('Get Backstage identity');
    await expect(result).toContainText('"userEntityRef": "user:default/grace"');
    await expect(app.getByRole('button', { name: 'Get ID token' })).toHaveCount(0);

    await press('Sign out');
    await expect(state).toHaveText('sessionState$(): SignedOut');
    await press('Get profile');
    await dialog.getByRole('button', { name: 'Reject All' }).click();
    await expect(app.getByRole('alert')).toContainText('rejected by user');

    // Google is another provider with a session of its own, and with OpenID Connect.
    await navigate(app, 'Google');
    await expect(state).toHaveText('sessionState$(): SignedOut');
    await press('Get ID token');
    await expect(dialog).toContainText('Google');
    await dialog.getByRole('button', { name: 'Log in' }).click();
    await expect(result).toContainText('"email": "grace@example.com"');
    await expect(state).toHaveText('sessionState$(): SignedIn');
  });
});
