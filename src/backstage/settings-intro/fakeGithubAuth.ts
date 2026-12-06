import {
  ApiBlueprint,
  createFrontendModule,
  githubAuthApiRef,
  SessionState,
  type ProfileInfo,
} from '@backstage/frontend-plugin-api';
import type { Observable } from '@backstage/types';

type Listener<T> = { next?: (value: T) => void };

/** A value that tells its listeners about every change, and about the value of now. */
class Watched<T> implements Observable<T> {
  private readonly listeners = new Set<Listener<T>>();

  constructor(private value: T) {}

  get current() {
    return this.value;
  }

  set(value: T) {
    this.value = value;
    for (const listener of this.listeners) listener.next?.(value);
  }

  [Symbol.observable]() {
    return this;
  }

  subscribe(listenerOrNext?: Listener<T> | ((value: T) => void)) {
    const listener: Listener<T> =
      typeof listenerOrNext === 'function' ? { next: listenerOrNext } : (listenerOrNext ?? {});
    this.listeners.add(listener);
    listener.next?.(this.value);
    const listeners = this.listeners;
    return {
      unsubscribe: () => void listeners.delete(listener),
      get closed() {
        return !listeners.has(listener);
      },
    };
  }
}

/** The account of the person at GitHub. It is not the account of the portal. */
export const githubProfile: ProfileInfo = {
  displayName: 'grace-h',
  email: 'grace-h@users.noreply.github.example',
};

/**
 * The GitHub auth API of the app, without GitHub. In a real portal `signIn` opens a window
 * of GitHub, and the person allows the portal to act for them. Here a sign-in works at once.
 */
export class FakeGithubAuth {
  private readonly state = new Watched<SessionState>(SessionState.SignedOut);

  sessionState$(): Observable<SessionState> {
    return this.state;
  }

  async signIn() {
    this.state.set(SessionState.SignedIn);
  }

  async signOut() {
    this.state.set(SessionState.SignedOut);
  }

  private get signedIn() {
    return this.state.current === SessionState.SignedIn;
  }

  async getProfile() {
    return this.signedIn ? githubProfile : undefined;
  }

  /** Plugins ask for this token to call GitHub as the person. */
  async getAccessToken() {
    return this.signedIn ? 'token-of-grace-h' : '';
  }

  async getBackstageIdentity() {
    return undefined;
  }
}

/** Replaces the GitHub auth API of the `app` plugin, `api:app/github-auth`. */
export const fakeGithubAuthModule = createFrontendModule({
  pluginId: 'app',
  extensions: [
    ApiBlueprint.make({
      name: 'github-auth',
      params: (defineParams) =>
        defineParams({
          api: githubAuthApiRef,
          deps: {},
          factory: () => new FakeGithubAuth(),
        }),
    }),
  ],
});
