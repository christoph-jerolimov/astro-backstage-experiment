import { SessionState, type OAuthRequestApi } from '@backstage/frontend-plugin-api';
import { describe, expect, it } from 'vitest';
import { FakeAuthProvider, FakeOidcAuthProvider } from './FakeAuthProvider';
import { readClaims } from './fakeJwt';

/** An OAuth request API whose user answers every login request at once. */
function oauthRequestApi(answer: 'log in' | 'reject') {
  const requests: string[][] = [];
  const api = {
    createAuthRequester: ({ onAuthRequest }) => {
      return async (scopes) => {
        requests.push([...scopes]);
        if (answer === 'reject') throw new Error('Login failed, rejected by user');
        return onAuthRequest(scopes);
      };
    },
  } as OAuthRequestApi;
  return { api, requests };
}

const options = {
  provider: { id: 'github', title: 'GitHub', icon: null as never },
  defaultScopes: ['read:user'],
  profile: { displayName: 'grace-h', email: 'grace-h@example.com' },
  userEntityRef: 'user:default/grace',
};

describe('FakeAuthProvider', () => {
  it('has no session before the first request, and does not ask for an optional one', async () => {
    const { api, requests } = oauthRequestApi('log in');
    const provider = new FakeAuthProvider({ ...options, oauthRequestApi: api });

    expect(await provider.getAccessToken('repo', { optional: true })).toBe('');
    expect(await provider.getProfile({ optional: true })).toBeUndefined();
    expect(await provider.getBackstageIdentity({ optional: true })).toBeUndefined();
    expect(requests).toEqual([]);
  });

  it('asks for the default scopes and the wanted ones, and only once for the same scopes', async () => {
    const { api, requests } = oauthRequestApi('log in');
    const provider = new FakeAuthProvider({ ...options, oauthRequestApi: api });
    const states: SessionState[] = [];
    provider.sessionState$().subscribe((state) => states.push(state));

    await provider.signIn();
    expect(await provider.getAccessToken()).toBe('github-access-token (read:user)');
    expect(await provider.getAccessToken('repo gist')).toBe(
      'github-access-token (read:user repo gist)',
    );
    expect(await provider.getAccessToken(['repo'])).toBe(
      'github-access-token (read:user repo gist)',
    );
    expect(requests).toEqual([['read:user'], ['read:user', 'repo', 'gist']]);

    expect(await provider.getProfile()).toEqual(options.profile);
    const identity = await provider.getBackstageIdentity();
    expect(identity?.identity.userEntityRef).toBe('user:default/grace');
    expect(readClaims(identity!.token).sub).toBe('user:default/grace');

    await provider.signOut();
    expect(await provider.getAccessToken(undefined, { optional: true })).toBe('');
    expect(states).toEqual([SessionState.SignedOut, SessionState.SignedIn, SessionState.SignedOut]);
  });

  it('rejects the call when the user rejects the login', async () => {
    const { api } = oauthRequestApi('reject');
    const provider = new FakeAuthProvider({ ...options, oauthRequestApi: api });

    await expect(provider.getAccessToken('repo')).rejects.toThrow('rejected by user');
  });

  it('has an ID token for a provider with OpenID Connect, with the scope openid', async () => {
    const { api, requests } = oauthRequestApi('log in');
    const provider = new FakeOidcAuthProvider({ ...options, oauthRequestApi: api });

    expect(await provider.getIdToken({ optional: true })).toBe('');
    expect(readClaims(await provider.getIdToken())).toMatchObject({
      email: 'grace-h@example.com',
    });
    expect(requests).toEqual([['read:user', 'openid']]);
  });
});
