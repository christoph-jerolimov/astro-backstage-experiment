import {
  ApiBlueprint,
  coreApis,
  createApiRef,
  createFrontendModule,
  githubAuthApiRef,
  gitlabAuthApiRef,
  type OAuthApi,
  type OAuthRequestApi,
  type ProfileInfoApi,
  type SessionApi,
} from '@backstage/frontend-plugin-api';
import { scmAuthApiRef } from '@backstage/integration-react';
import { RiGithubFill, RiGitlabFill } from '@remixicon/react';
import type { JSX } from 'react';
import { FakeOidcAuthProvider } from '../auth-provider-apis/FakeAuthProvider';
import { createScmAuth } from './createScmAuth';

/** Backstage has no ref for a GitHub Enterprise on an own host. The app creates one. */
export const gheAuthApiRef = createApiRef<OAuthApi & ProfileInfoApi & SessionApi>().with({
  id: 'internal.auth.ghe',
  pluginId: 'app',
});

/**
 * A provider without an auth backend, from the post about the auth provider APIs. The ref of
 * GitLab wants an ID token, this provider has one.
 */
function fakeProvider(
  oauthRequestApi: OAuthRequestApi,
  id: string,
  title: string,
  icon: JSX.Element,
) {
  return new FakeOidcAuthProvider({
    provider: { id, title, icon },
    oauthRequestApi,
    defaultScopes: [],
    profile: { displayName: 'grace-h' },
    userEntityRef: 'user:default/grace',
  });
}

const deps = { oauthRequestApi: coreApis.internal.oauthRequest };

const githubAuth = ApiBlueprint.make({
  name: 'github-auth',
  params: (defineParams) =>
    defineParams({
      api: githubAuthApiRef,
      deps,
      factory: ({ oauthRequestApi }) =>
        fakeProvider(oauthRequestApi, 'github', 'GitHub', <RiGithubFill />),
    }),
});

const gheAuth = ApiBlueprint.make({
  name: 'ghe-auth',
  params: (defineParams) =>
    defineParams({
      api: gheAuthApiRef,
      deps,
      factory: ({ oauthRequestApi }) =>
        fakeProvider(oauthRequestApi, 'ghe', 'GitHub Enterprise', <RiGithubFill />),
    }),
});

const gitlabAuth = ApiBlueprint.make({
  name: 'gitlab-auth',
  params: (defineParams) =>
    defineParams({
      api: gitlabAuthApiRef,
      deps,
      factory: ({ oauthRequestApi }) =>
        fakeProvider(oauthRequestApi, 'gitlab', 'GitLab', <RiGitlabFill />),
    }),
});

/** Replaces `api:app/scm-auth`, the SCM auth API of the `app` plugin. */
const scmAuth = ApiBlueprint.make({
  name: 'scm-auth',
  params: (defineParams) =>
    defineParams({
      api: scmAuthApiRef,
      deps: { github: githubAuthApiRef, ghe: gheAuthApiRef, gitlab: gitlabAuthApiRef },
      factory: (providers) => createScmAuth(providers),
    }),
});

export const scmAuthModule = createFrontendModule({
  pluginId: 'app',
  extensions: [githubAuth, gheAuth, gitlabAuth, scmAuth],
});
