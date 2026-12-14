import type { OAuthApi, OpenIdConnectApi } from '@backstage/frontend-plugin-api';

/**
 * An auth API of the app, like the one for Google, without the provider. A real one opens a
 * window where the user signs in, and returns tokens of the provider. This one makes its
 * tokens from its name and the scope, so the page shows what was asked for.
 */
export class MemoryAuth implements OAuthApi, OpenIdConnectApi {
  constructor(private readonly provider: string) {}

  async getAccessToken(scope?: string | string[]) {
    return `${this.provider} access token for ${[scope ?? []].flat().join(' ')}`;
  }

  async getIdToken() {
    return `${this.provider} ID token`;
  }
}
