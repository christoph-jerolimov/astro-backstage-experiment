import type { TechDocsApi } from '@backstage/plugin-techdocs-react';
import { describe, expect, it, vi } from 'vitest';
import { loadDocsInfo } from './loadDocsInfo';

function createApi(overrides: Partial<TechDocsApi> = {}): TechDocsApi {
  return {
    getApiOrigin: async () => 'http://localhost:7007/api/techdocs',
    getCookie: async () => ({ expiresAt: '2026-01-01T00:00:00.000Z' }),
    getTechDocsMetadata: async () => ({ site_name: 'Shop API', site_description: 'The docs' }),
    getEntityMetadata: async (ref) => ({
      apiVersion: 'backstage.io/v1alpha1',
      kind: 'Component',
      metadata: { name: ref.name, annotations: { 'backstage.io/techdocs-ref': 'dir:.' } },
      spec: { owner: 'group:default/team-backend', lifecycle: 'production' },
    }),
    ...overrides,
  };
}

describe('loadDocsInfo', () => {
  it('calls both methods with the parts of the entity ref', async () => {
    const getTechDocsMetadata = vi.fn(createApi().getTechDocsMetadata);
    const api = createApi({ getTechDocsMetadata });

    await expect(loadDocsInfo(api, 'component:default/shop-api')).resolves.toEqual({
      site: { name: 'Shop API', description: 'The docs' },
      entity: {
        title: 'shop-api',
        owner: 'group:default/team-backend',
        lifecycle: 'production',
        source: 'dir:.',
      },
    });
    expect(getTechDocsMetadata).toHaveBeenCalledWith({
      kind: 'component',
      namespace: 'default',
      name: 'shop-api',
    });
  });

  it('prefers the title of the entity and the location that the backend found', async () => {
    const api = createApi({
      getEntityMetadata: async () => ({
        apiVersion: 'backstage.io/v1alpha1',
        kind: 'Component',
        metadata: { name: 'shop-api', title: 'Shop API' },
        locationMetadata: { type: 'url', target: 'https://example.com/shop-api' },
      }),
    });

    const info = await loadDocsInfo(api, 'component:default/shop-api');

    expect(info.entity).toEqual({
      title: 'Shop API',
      owner: '',
      lifecycle: '',
      source: 'https://example.com/shop-api',
    });
  });

  it('returns the message of an error, also for a ref that is not one', async () => {
    const api = createApi({
      getTechDocsMetadata: async () => {
        throw new Error('There is no documentation');
      },
    });

    await expect(loadDocsInfo(api, 'component:default/shop-api')).resolves.toEqual({
      error: 'There is no documentation',
    });
    expect((await loadDocsInfo(createApi(), 'not a ref')).error).toMatch(/not a ref/);
  });
});
