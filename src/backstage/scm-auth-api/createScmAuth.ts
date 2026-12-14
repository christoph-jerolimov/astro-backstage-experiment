import type { OAuthApi } from '@backstage/frontend-plugin-api';
import { ScmAuth, type ScmAuthApi } from '@backstage/integration-react';

/** The auth provider APIs of the three hosts where the company of this app has its code. */
export interface ScmAuthProviders {
  github: OAuthApi;
  /** GitHub Enterprise, on a host of the company. */
  ghe: OAuthApi;
  gitlab: OAuthApi;
}

/**
 * Creates the SCM auth API of the app. Every `ScmAuth` is for one host and knows the scopes
 * of its kind of provider. `merge` creates one API that picks by the host of the URL.
 */
export function createScmAuth({ github, ghe, gitlab }: ScmAuthProviders): ScmAuthApi {
  return ScmAuth.merge(
    // Without a host this is for github.com.
    ScmAuth.forGithub(github),
    ScmAuth.forGithub(ghe, { host: 'ghe.example.com' }),
    ScmAuth.forGitlab(gitlab),
  );
}
