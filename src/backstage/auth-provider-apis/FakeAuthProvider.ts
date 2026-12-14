import {
  SessionState,
  type AuthProviderInfo,
  type AuthRequestOptions,
  type BackstageIdentityApi,
  type BackstageIdentityResponse,
  type OAuthApi,
  type OAuthRequestApi,
  type OAuthRequester,
  type OAuthScope,
  type OpenIdConnectApi,
  type ProfileInfo,
  type ProfileInfoApi,
  type SessionApi,
} from '@backstage/frontend-plugin-api';
import type { Observable } from '@backstage/types';
import { createFakeJwt } from './fakeJwt';
import { hasScopes, normalizeScopes } from './scopes';

export interface FakeAuthProviderOptions {
  /** The provider as the login dialog of the app shows it. */
  provider: AuthProviderInfo;
  oauthRequestApi: OAuthRequestApi;
  /** The scopes of every session, also of one that `signIn` starts. */
  defaultScopes: string[];
  /** The account of the user at the provider. */
  profile: ProfileInfo;
  /** The user of the catalog that the auth backend finds for the account. */
  userEntityRef: string;
}

type Listener = { next?: (state: SessionState) => void };

/**
 * An auth provider API without an auth backend and without a provider. A real one opens a
 * popup of the provider when it needs a session. This one grants every scope that the
 * user allows in the login dialog of the app.
 */
export class FakeAuthProvider
  implements OAuthApi, ProfileInfoApi, BackstageIdentityApi, SessionApi
{
  /** The scopes that the user has granted. Without them there is no session. */
  private granted?: Set<string>;
  private readonly listeners = new Set<Listener>();
  private emitted: SessionState = SessionState.SignedOut;
  private readonly requestLogin: OAuthRequester<Set<string>>;

  constructor(protected readonly options: FakeAuthProviderOptions) {
    // The OAuth request API shows the login dialog. It calls `onAuthRequest` when the user
    // presses "Log in", a real provider opens its popup there.
    this.requestLogin = options.oauthRequestApi.createAuthRequester({
      provider: options.provider,
      onAuthRequest: async (scopes) => scopes,
    });
  }

  /** Returns the scopes of the session. Starts or extends the session if it has to and may. */
  protected async getSession(wanted: Set<string>, options: AuthRequestOptions = {}) {
    if (this.granted && hasScopes(this.granted, wanted)) return this.granted;
    // An optional request never asks the user.
    if (options.optional) return undefined;

    const scopes = new Set([...this.options.defaultScopes, ...(this.granted ?? []), ...wanted]);
    // This promise is rejected when the user rejects the request.
    this.granted = await this.requestLogin(scopes);
    this.emit();
    return this.granted;
  }

  async getAccessToken(scope?: OAuthScope, options?: AuthRequestOptions) {
    const session = await this.getSession(normalizeScopes(scope), options);
    // A real token doesn't show its scopes. This one does, for the readers of the post.
    return session ? `${this.options.provider.id}-access-token (${[...session].join(' ')})` : '';
  }

  async getProfile(options?: AuthRequestOptions) {
    const session = await this.getSession(new Set(), options);
    return session && this.options.profile;
  }

  async getBackstageIdentity(
    options?: AuthRequestOptions,
  ): Promise<BackstageIdentityResponse | undefined> {
    const session = await this.getSession(new Set(), options);
    if (!session) return undefined;
    const { userEntityRef } = this.options;
    return {
      // The auth backend creates this token, the backends of Backstage accept it.
      token: createFakeJwt({ sub: userEntityRef, ent: [userEntityRef] }),
      identity: { type: 'user', userEntityRef, ownershipEntityRefs: [userEntityRef] },
    };
  }

  async signIn() {
    await this.getAccessToken();
  }

  async signOut() {
    this.granted = undefined;
    this.emit();
  }

  private get state() {
    return this.granted ? SessionState.SignedIn : SessionState.SignedOut;
  }

  /** Tells the subscribers about a change. A session with more scopes is not one. */
  private emit() {
    if (this.state === this.emitted) return;
    this.emitted = this.state;
    for (const listener of this.listeners) listener.next?.(this.state);
  }

  /** Tells a subscriber the state of now, and then every change. */
  sessionState$(): Observable<SessionState> {
    const { listeners } = this;
    const getState = () => this.state;
    return {
      [Symbol.observable]() {
        return this;
      },
      subscribe(listenerOrNext?: Listener | ((state: SessionState) => void)) {
        const listener: Listener =
          typeof listenerOrNext === 'function' ? { next: listenerOrNext } : (listenerOrNext ?? {});
        listeners.add(listener);
        listener.next?.(getState());
        return {
          unsubscribe: () => void listeners.delete(listener),
          get closed() {
            return !listeners.has(listener);
          },
        };
      },
    };
  }
}

/** A provider with OpenID Connect also has an ID token, a token that says who the user is. */
export class FakeOidcAuthProvider extends FakeAuthProvider implements OpenIdConnectApi {
  async getIdToken(options?: AuthRequestOptions) {
    const session = await this.getSession(new Set(['openid']), options);
    const { provider, profile } = this.options;
    return session
      ? createFakeJwt({
          iss: `https://${provider.id}.example`,
          sub: '1234567890',
          email: profile.email ?? '',
          // The time when the token expires, in seconds. It is the same for every token here.
          exp: 1800000000,
        })
      : '';
  }
}
