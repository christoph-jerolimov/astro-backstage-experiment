import {
  ApiBlueprint,
  coreApis,
  createFrontendModule,
  githubAuthApiRef,
  googleAuthApiRef,
} from '@backstage/frontend-plugin-api';
import { RiGithubFill, RiGoogleFill } from '@remixicon/react';
import { FakeAuthProvider, FakeOidcAuthProvider } from './FakeAuthProvider';

/** Replaces `api:app/github-auth`. The API of the `app` plugin needs the auth backend. */
const githubAuth = ApiBlueprint.make({
  name: 'github-auth',
  params: (defineParams) =>
    defineParams({
      api: githubAuthApiRef,
      deps: { oauthRequestApi: coreApis.internal.oauthRequest },
      factory: ({ oauthRequestApi }) =>
        new FakeAuthProvider({
          provider: { id: 'github', title: 'GitHub', icon: <RiGithubFill /> },
          oauthRequestApi,
          defaultScopes: ['read:user'],
          profile: { displayName: 'grace-h', email: 'grace-h@users.noreply.github.example' },
          userEntityRef: 'user:default/grace',
        }),
    }),
});

/** Replaces `api:app/google-auth`. Google has OpenID Connect, the API has an ID token. */
const googleAuth = ApiBlueprint.make({
  name: 'google-auth',
  params: (defineParams) =>
    defineParams({
      api: googleAuthApiRef,
      deps: { oauthRequestApi: coreApis.internal.oauthRequest },
      factory: ({ oauthRequestApi }) =>
        new FakeOidcAuthProvider({
          provider: { id: 'google', title: 'Google', icon: <RiGoogleFill /> },
          oauthRequestApi,
          defaultScopes: ['openid', 'email', 'profile'],
          profile: { displayName: 'Grace Hopper', email: 'grace@example.com' },
          userEntityRef: 'user:default/grace',
        }),
    }),
});

export const fakeAuthModule = createFrontendModule({
  pluginId: 'app',
  extensions: [githubAuth, googleAuth],
});
