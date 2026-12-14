import { expect, test, type Locator } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'identity-api';
const TITLE = 'Identity API app';

test.describe('IdentityApi', () => {
  testPost(POST, { ref: 'coreApis.identity', id: 'core.identity' });

  const answer = (app: Locator, method: string) => app.getByRole('figure', { name: method });
  const components = (app: Locator) =>
    app.getByRole('list', { name: 'Components' }).getByRole('listitem');

  async function signIn(app: Locator, name: string) {
    await app.getByRole('group', { name: 'Accounts' }).getByRole('button', { name }).click();
    await expect(app.getByRole('status')).toHaveText(`Hello, ${name}`);
  }

  test('shows the profile, the identity and the token of the account', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);
    await expect(app.getByRole('heading', { level: 1, name: 'Who are you?' })).toBeVisible();

    await signIn(app, 'Ada');
    await expect(answer(app, 'getProfileInfo()')).toContainText('"email": "ada@example.com"');
    await expect(answer(app, 'getBackstageIdentity()')).toContainText(
      '"userEntityRef": "user:default/ada"',
    );
    await expect(answer(app, 'getBackstageIdentity()')).toContainText('"group:default/team-web"');
    await expect(answer(app, 'getCredentials()')).toContainText('"token": "token-of-ada"');
    await expect(components(app)).toHaveText([
      'Shop frontend, of group:default/team-web: yours',
      'Shop API, of group:default/team-backend: not yours',
      'Notes of Ada, of user:default/ada: yours',
    ]);
  });

  test('signs out to the sign-in page, and signs in another account', async ({ page }) => {
    const app = await openApp(page, POST, TITLE);
    const url = page.url();
    await signIn(app, 'Ada');

    await app.getByRole('button', { name: 'Sign out' }).click();
    await expect(app.getByRole('heading', { level: 1, name: 'Who are you?' })).toBeVisible();
    // A sign-out of a real app loads its start page. This one stays in the post.
    expect(page.url()).toBe(url);

    await signIn(app, 'Grace');
    await expect(answer(app, 'getBackstageIdentity()')).toContainText('"group:default/admins"');
    await expect(components(app)).toHaveText([/not yours$/, /: yours$/, /not yours$/]);

    await app.getByRole('button', { name: 'Sign out' }).click();
    await signIn(app, 'Demo user');
    await expect(answer(app, 'getProfileInfo()')).not.toContainText('email');
    await expect(answer(app, 'getCredentials()')).toHaveText(/^getCredentials\(\)\s*\{\}$/);
    await expect(components(app)).toHaveText([/not yours$/, /not yours$/, /not yours$/]);
  });
});
