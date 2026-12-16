import type { DiscoveryApi } from '@backstage/frontend-plugin-api';

/**
 * A discovery API for a company where every backend is behind one gateway, and the gateway
 * wants the version of the API in the path.
 */
export class GatewayDiscovery implements DiscoveryApi {
  readonly #gatewayUrl: string;

  constructor(gatewayUrl: string) {
    // A base URL has no slash at the end, the callers add `/path` to it.
    this.#gatewayUrl = gatewayUrl.replace(/\/+$/, '');
  }

  async getBaseUrl(pluginId: string): Promise<string> {
    return `${this.#gatewayUrl}/${encodeURIComponent(pluginId)}/v1`;
  }
}
