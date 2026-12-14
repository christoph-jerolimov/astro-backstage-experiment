import type { AuthRequestOptions, OAuthApi } from '@backstage/frontend-plugin-api';
import { describe, expect, it } from 'vitest';
import { createScmAuth } from './createScmAuth';

/** An auth provider API that answers with its name, and keeps what it was asked for. */
function provider(name: string) {
  const calls: { scopes: unknown; options?: AuthRequestOptions }[] = [];
  const api: OAuthApi = {
    getAccessToken: async (scopes, options) => {
      calls.push({ scopes, options });
      return `${name}-token`;
    },
  };
  return { api, calls };
}

function setup() {
  const github = provider('github');
  const ghe = provider('ghe');
  const gitlab = provider('gitlab');
  const scmAuth = createScmAuth({ github: github.api, ghe: ghe.api, gitlab: gitlab.api });
  return { scmAuth, github, ghe, gitlab };
}

describe('createScmAuth', () => {
  it('picks the provider by the host of the URL, and returns the token with a header', async () => {
    const { scmAuth, github, ghe, gitlab } = setup();

    expect(await scmAuth.getCredentials({ url: 'https://github.com/acme/shop' })).toEqual({
      token: 'github-token',
      headers: { Authorization: 'Bearer github-token' },
    });
    expect((await scmAuth.getCredentials({ url: 'https://ghe.example.com/acme' })).token).toBe(
      'ghe-token',
    );
    expect((await scmAuth.getCredentials({ url: 'https://gitlab.com/acme/shop' })).token).toBe(
      'gitlab-token',
    );

    expect(github.calls).toEqual([{ scopes: ['repo', 'read:org', 'read:user'], options: {} }]);
    expect(ghe.calls[0].scopes).toEqual(['repo', 'read:org', 'read:user']);
    expect(gitlab.calls[0].scopes).toEqual(['read_user', 'read_api', 'read_repository']);
  });

  it('adds scopes to write, own scopes for the provider, and passes the options on', async () => {
    const { scmAuth, github, gitlab } = setup();

    await scmAuth.getCredentials({
      url: 'https://github.com/acme/shop',
      optional: true,
      additionalScope: {
        repoWrite: true,
        customScopes: { github: ['workflow', 'repo'], gitlab: ['sudo'] },
      },
    });
    await scmAuth.getCredentials({
      url: 'https://gitlab.com/acme/shop',
      additionalScope: { repoWrite: true },
    });

    expect(github.calls).toEqual([
      {
        scopes: ['repo', 'read:org', 'read:user', 'gist', 'workflow'],
        options: { optional: true },
      },
    ]);
    expect(gitlab.calls[0].scopes).toEqual([
      'read_user',
      'read_api',
      'read_repository',
      'write_repository',
      'api',
    ]);
  });

  it('fails for a host without a provider, also for another host of the same company', async () => {
    const { scmAuth } = setup();

    await expect(
      scmAuth.getCredentials({ url: 'https://bitbucket.org/acme/shop' }),
    ).rejects.toThrow("No auth provider available for 'https://bitbucket.org/acme/shop'");
    await expect(scmAuth.getCredentials({ url: 'https://api.github.com/user' })).rejects.toThrow(
      'No auth provider available',
    );
    await expect(scmAuth.getCredentials({ url: 'github.com/acme/shop' })).rejects.toThrow(
      'Invalid URL',
    );
  });
});
