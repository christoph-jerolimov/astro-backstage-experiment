import {
  createApiRef,
  type AuthProviderInfo,
  type OAuthRequestApi,
} from '@backstage/frontend-plugin-api';

/** What a plugin sees of an auth provider: it asks for a token, and waits. */
export interface FakeAuthApi {
  getAccessToken(scopes: string[]): Promise<string>;
}

export const calendarAuthApiRef = createApiRef<FakeAuthApi>().with({
  id: 'plugin.office.calendar-auth',
  pluginId: 'office',
});

export const mailAuthApiRef = createApiRef<FakeAuthApi>().with({
  id: 'plugin.office.mail-auth',
  pluginId: 'office',
});

/**
 * An auth provider without a backend. A real one opens a popup with the login page of the
 * provider in `onAuthRequest`, this one grants every scope at once.
 */
export function createFakeAuth(
  oauthRequestApi: OAuthRequestApi,
  provider: AuthProviderInfo,
): FakeAuthApi {
  // The session: the scopes that the user granted so far. It is gone after a reload.
  let granted = new Set<string>();

  // One requester for the provider. All calls that wait at the same time become one request.
  const requestScopes = oauthRequestApi.createAuthRequester<Set<string>>({
    provider,
    // Runs when the user accepts the request, with the scopes of all calls that wait.
    onAuthRequest: async (scopes) => {
      granted = new Set([...granted, ...scopes]);
      return granted;
    },
  });

  return {
    async getAccessToken(scopes) {
      let session = granted;
      if (scopes.some((scope) => !session.has(scope))) {
        // Waits until the user accepts the request. Throws when the user rejects it.
        session = await requestScopes(new Set(scopes));
      }
      return `${provider.id} token for ${[...session].sort().join(' ')}`;
    },
  };
}
