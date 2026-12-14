import { describe, expect, it, vi } from 'vitest';
import { accounts, createIdentity, isOwnedBy } from './accounts';

const [ada, , demo] = accounts;

describe('createIdentity', () => {
  it('answers with the profile, the identity and the token of the account', async () => {
    const identityApi = createIdentity(ada, () => {});

    expect(await identityApi.getProfileInfo()).toEqual({
      displayName: 'Ada',
      email: 'ada@example.com',
    });
    expect(await identityApi.getBackstageIdentity()).toEqual({
      type: 'user',
      userEntityRef: 'user:default/ada',
      ownershipEntityRefs: ['user:default/ada', 'group:default/team-web'],
    });
    expect(await identityApi.getCredentials()).toEqual({ token: 'token-of-ada' });
  });

  it('has no token for the demo user, who owns only what is their own', async () => {
    const identityApi = createIdentity(demo, () => {});

    expect(await identityApi.getCredentials()).toEqual({});
    expect((await identityApi.getBackstageIdentity()).ownershipEntityRefs).toEqual([
      'user:default/demo',
    ]);
  });

  it('tells the app of the post about a sign-out', () => {
    const onSignOut = vi.fn();
    void createIdentity(ada, onSignOut).signOut();
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });
});

describe('isOwnedBy', () => {
  it('is true for the user and for the groups of the user', async () => {
    const identity = await createIdentity(ada, () => {}).getBackstageIdentity();

    expect(isOwnedBy(identity, 'user:default/ada')).toBe(true);
    expect(isOwnedBy(identity, 'group:default/team-web')).toBe(true);
    expect(isOwnedBy(identity, 'group:default/team-backend')).toBe(false);
  });
});
