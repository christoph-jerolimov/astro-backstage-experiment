import { expect, test } from '@playwright/test';
import { openApp, testPost } from './helpers';

const POST = 'oauth-request-api';

test.describe('OAuthRequestApi', () => {
  testPost(POST, { ref: 'coreApis.internal.oauthRequest', id: 'core.oauthrequest' });

  test('merges the requests of a provider, and resolves or rejects the waiting calls', async ({
    page,
  }) => {
    const app = await openApp(page, POST, 'OAuth request API app');
    const requests = app.getByRole('region', { name: 'Login requests' });
    const status = (name: string) => app.getByRole('status', { name });
    const ask = (name: string) => app.getByRole('button', { name }).click();

    await expect(requests).toHaveText('No provider waits for a login.');
    await expect(status('Read the events')).toHaveText('Not asked yet');

    // Two calls for one provider are one request.
    await ask('Read the events');
    await ask('Add an event');
    await expect(status('Read the events')).toHaveText('Waiting for the login…');
    await expect(status('Add an event')).toHaveText('Waiting for the login…');
    await expect(requests.getByRole('group')).toHaveCount(1);
    await expect(requests.getByRole('group', { name: 'Calendar' })).toContainText(
      'Calendar asks you to log in.',
    );

    await requests.getByRole('button', { name: 'Log in' }).click();
    await expect(status('Read the events')).toHaveText(
      'calendar token for events.read events.write',
    );
    await expect(status('Add an event')).toHaveText('calendar token for events.read events.write');
    await expect(requests).toHaveText('No provider waits for a login.');

    // The session has the scope now.
    await ask('Read the events');
    await expect(status('Read the events')).toHaveText(
      'calendar token for events.read events.write',
    );
    await expect(requests.getByRole('group')).toHaveCount(0);

    await ask('Read the mail');
    await requests
      .getByRole('group', { name: 'Mail' })
      .getByRole('button', { name: 'Reject' })
      .click();
    await expect(status('Read the mail')).toHaveText(
      'RejectedError: Login failed, rejected by user',
    );
    await expect(requests).toHaveText('No provider waits for a login.');
  });
});
