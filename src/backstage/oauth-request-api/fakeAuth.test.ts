import { OAuthRequestManager } from '@backstage/core-app-api';
import type { PendingOAuthRequest } from '@backstage/frontend-plugin-api';
import { describe, expect, it } from 'vitest';
import { createFakeAuth } from './fakeAuth';

async function setup() {
  const oauthRequestApi = new OAuthRequestManager();
  // What the dialog of the app does: it keeps the last list of pending requests.
  let pending: PendingOAuthRequest[] = [];
  oauthRequestApi.authRequest$().subscribe((requests) => {
    pending = requests;
  });
  const calendar = createFakeAuth(oauthRequestApi, {
    id: 'calendar',
    title: 'Calendar',
    icon: () => null,
  });
  const mail = createFakeAuth(oauthRequestApi, { id: 'mail', title: 'Mail', icon: () => null });
  // The API delivers the first, empty state of a new requester a moment later.
  await new Promise((resolve) => setTimeout(resolve));
  return { calendar, mail, getPending: () => pending };
}

describe('createFakeAuth', () => {
  it('merges the calls for one provider into one request with all scopes', async () => {
    const { calendar, mail, getPending } = await setup();
    const read = calendar.getAccessToken(['events.read']);
    const write = calendar.getAccessToken(['events.write']);
    const inbox = mail.getAccessToken(['mail.read']);
    expect(getPending().map((request) => request.provider.title)).toEqual(['Calendar', 'Mail']);

    await getPending()[0].trigger();
    expect(await read).toBe('calendar token for events.read events.write');
    expect(await write).toBe('calendar token for events.read events.write');
    expect(getPending().map((request) => request.provider.title)).toEqual(['Mail']);

    await getPending()[0].trigger();
    expect(await inbox).toBe('mail token for mail.read');
    expect(getPending()).toEqual([]);
  });

  it('asks only for scopes that the session does not have', async () => {
    const { calendar, getPending } = await setup();
    const read = calendar.getAccessToken(['events.read']);
    await getPending()[0].trigger();
    await read;

    expect(await calendar.getAccessToken(['events.read'])).toBe('calendar token for events.read');
    expect(getPending()).toEqual([]);

    const write = calendar.getAccessToken(['events.write']);
    expect(getPending()).toHaveLength(1);
    await getPending()[0].trigger();
    expect(await write).toBe('calendar token for events.read events.write');
  });

  it('fails all waiting calls with a RejectedError when the request is rejected', async () => {
    const { calendar, getPending } = await setup();
    const read = calendar.getAccessToken(['events.read']);
    const write = calendar.getAccessToken(['events.write']);
    getPending()[0].reject();

    await expect(read).rejects.toMatchObject({
      name: 'RejectedError',
      message: 'Login failed, rejected by user',
    });
    await expect(write).rejects.toMatchObject({ name: 'RejectedError' });
    expect(getPending()).toEqual([]);
  });
});
