import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'scm-auth-api';

test.describe('ScmAuthApi', () => {
  testPost(POST, { ref: 'scmAuthApiRef', id: 'core.scmauth' });

  test('gets credentials from the provider of the host, with more scopes to write', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'SCM auth API app');
    const credentials = app.getByRole('status', { name: 'Credentials' });
    const url = app.getByRole('textbox', { name: 'URL' });
    // The app renders its login dialog at the end of the page.
    const dialog = page.getByRole('dialog', { name: 'Login Required' });
    const get = () => app.getByRole('button', { name: 'Get credentials' }).click();
    const logIn = async (provider: string) => {
      await expect(dialog).toContainText(provider);
      await dialog.getByRole('button', { name: 'Log in' }).click();
    };

    await get();
    await logIn('GitHub');
    await expect(credentials).toContainText(
      '"token": "github-access-token (repo read:org read:user)"',
    );
    await expect(credentials).toContainText(
      '"Authorization": "Bearer github-access-token (repo read:org read:user)"',
    );

    // The session has these scopes, nobody asks again.
    await get();
    await expect(credentials).toContainText('github-access-token (repo read:org read:user)');
    await expect(dialog).toBeHidden();

    // The switch itself is hidden, its label takes the click.
    await app.getByText('Write access (repoWrite)').click();
    await get();
    await logIn('GitHub');
    await expect(credentials).toContainText('github-access-token (repo read:org read:user gist)');

    await url.fill('https://ghe.example.com/acme/shop');
    await get();
    await logIn('GitHub Enterprise');
    await expect(credentials).toContainText('ghe-access-token (repo read:org read:user gist)');

    await url.fill('https://gitlab.com/acme/shop');
    await get();
    await logIn('GitLab');
    await expect(credentials).toContainText(
      'gitlab-access-token (read_user read_api read_repository write_repository api)',
    );

    await url.fill('https://bitbucket.org/acme/shop');
    await get();
    await expect(app.getByRole('alert')).toContainText(
      "No auth provider available for 'https://bitbucket.org/acme/shop'",
    );
    await expect(dialog).toBeHidden();
  });
});
