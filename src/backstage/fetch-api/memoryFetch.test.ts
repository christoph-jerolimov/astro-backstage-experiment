import { ConfigReader } from '@backstage/config';
import { FrontendHostDiscovery } from '@backstage/core-app-api';
import type { IdentityApi } from '@backstage/frontend-plugin-api';
import { mockApis } from '@backstage/frontend-test-utils';
import { describe, expect, it } from 'vitest';
import { fetchConfig } from './fetchConfig';
import { createMemoryFetchApi } from './memoryFetchModule';
import { memoryNetwork, type Arrived } from './memoryNetwork';
import { adaIdentity } from './signedInModule';

const config = new ConfigReader({ ...fetchConfig, backend: { baseUrl: 'http://localhost:7007' } });
const discoveryApi = FrontendHostDiscovery.fromConfig(config);
const guest: IdentityApi = { ...adaIdentity, getCredentials: async () => ({}) };

const fetchApiOf = (identityApi: IdentityApi) =>
  createMemoryFetchApi({ config, identityApi, discoveryApi });

async function arrivedFor(
  fetchApi: { fetch: typeof fetch },
  url: string,
  init?: RequestInit,
): Promise<Arrived> {
  return (await fetchApi.fetch(url, init)).json();
}

describe('the fetch API of the post', () => {
  it('resolves plugin:// with the discovery API, and keeps the path and the query', async () => {
    const fetchApi = fetchApiOf(adaIdentity);

    expect(await arrivedFor(fetchApi, 'plugin://echo/hello?name=ada')).toEqual({
      method: 'GET',
      url: 'http://localhost:7007/api/echo/hello?name=ada',
      authorization: 'Bearer token-of-ada',
    });
    // The config has an endpoint for this plugin, on another host. It gets the token too.
    expect(await arrivedFor(fetchApi, 'plugin://reports/list', { method: 'POST' })).toEqual({
      method: 'POST',
      url: 'https://reports.example.com/api/reports/list',
      authorization: 'Bearer token-of-ada',
    });
  });

  it('adds the token only to requests to the backend', async () => {
    const fetchApi = fetchApiOf(adaIdentity);

    expect((await arrivedFor(fetchApi, 'http://localhost:7007/api/echo/hello')).authorization).toBe(
      'Bearer token-of-ada',
    );
    expect(await arrivedFor(fetchApi, 'https://example.com/data.json')).toEqual({
      method: 'GET',
      url: 'https://example.com/data.json',
      authorization: null,
    });
  });

  it('keeps a header of the caller, and adds none for a guest', async () => {
    const own = { headers: { Authorization: 'Basic abc' } };
    expect(
      (await arrivedFor(fetchApiOf(adaIdentity), 'plugin://echo/hello', own)).authorization,
    ).toBe('Basic abc');
    expect((await arrivedFor(fetchApiOf(guest), 'plugin://echo/hello')).authorization).toBeNull();
  });

  it('answers a missing path with a status, and does not throw', async () => {
    const response = await fetchApiOf(adaIdentity).fetch('plugin://echo/missing');
    expect(response.ok).toBe(false);
    expect(response.status).toBe(404);
    expect(response.statusText).toBe('Not Found');
  });
});

describe('mockApis.fetch', () => {
  it('builds a fetch API for a test, with the token for every address', async () => {
    const fetchApi = mockApis.fetch({
      baseImplementation: memoryNetwork,
      resolvePluginProtocol: { discoveryApi },
      injectIdentityAuth: { token: 'token-of-a-test' },
    });

    expect(await arrivedFor(fetchApi, 'plugin://echo/hello')).toEqual({
      method: 'GET',
      url: 'http://localhost:7007/api/echo/hello',
      authorization: 'Bearer token-of-a-test',
    });
    expect((await arrivedFor(fetchApi, 'https://example.com/data.json')).authorization).toBe(
      'Bearer token-of-a-test',
    );
  });
});
