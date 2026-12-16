import { ConfigReader } from '@backstage/config';
import { ScmIntegrations } from '@backstage/integration';
import { describe, expect, it } from 'vitest';
import { describeUrl } from './describeUrl';
import { integrationsConfig } from './integrationsConfig';

const registry = ScmIntegrations.fromConfig(new ConfigReader(integrationsConfig));

describe('describeUrl', () => {
  it('has the integrations of the config before the public hosts', () => {
    expect(registry.list().map(({ type, title }) => `${type}: ${title}`)).toEqual([
      'awsS3: amazonaws.com',
      'azureBlobStorage: blob.core.windows.net',
      'azure: dev.azure.com',
      'bitbucketCloud: bitbucket.org',
      'github: ghe.example.com',
      'github: github.com',
      'gitlab: gitlab.example.com',
      'gitlab: gitlab.com',
      'googleGcs: storage.cloud.google.com',
    ]);
    expect(registry.github.list().map(({ title }) => title)).toEqual([
      'ghe.example.com',
      'github.com',
    ]);
    expect(registry.byHost('gitlab.example.com')?.type).toBe('gitlab');
  });

  it('resolves paths and edit URLs as the host of the URL has them', () => {
    const url = 'https://ghe.example.com/acme/shop/blob/main/services/api/catalog-info.yaml';
    expect(describeUrl(registry, { url, path: './docs/index.md' })).toEqual({
      integration: 'github (ghe.example.com)',
      editUrl: 'https://ghe.example.com/acme/shop/edit/main/services/api/catalog-info.yaml',
      resolvedUrl: 'https://ghe.example.com/acme/shop/tree/main/services/api/docs/index.md',
    });
    // A path with a slash at the start begins at the root of the repository.
    expect(describeUrl(registry, { url, path: '/README.md', lineNumber: 12 }).resolvedUrl).toBe(
      'https://ghe.example.com/acme/shop/tree/main/README.md#L12',
    );

    expect(
      describeUrl(registry, {
        url: 'https://gitlab.example.com/acme/shop/-/blob/main/catalog-info.yaml',
        path: '/README.md',
      }),
    ).toEqual({
      integration: 'gitlab (gitlab.example.com)',
      editUrl: 'https://gitlab.example.com/acme/shop/-/edit/main/catalog-info.yaml',
      resolvedUrl: 'https://gitlab.example.com/acme/shop/-/blob/main/README.md',
    });
  });

  it('keeps the URL of a host without an integration', () => {
    const url = 'https://git.example.org/acme/shop/blob/main/catalog-info.yaml';
    expect(describeUrl(registry, { url, path: './docs/index.md' })).toEqual({
      integration: undefined,
      editUrl: url,
      resolvedUrl: 'https://git.example.org/acme/shop/blob/main/docs/index.md',
    });
  });

  it('reports a base that is no URL', () => {
    expect(describeUrl(registry, { url: 'shop', path: '/README.md' })).toEqual({
      integration: undefined,
      editUrl: 'shop',
      error: 'Error: URL parsing failed.',
    });
  });
});
