import { describe, expect, it } from 'vitest';
import { FakeImportApi } from '../import-intro/fakeImportApi';
import { createCompany, examples } from '../import-intro/importExamples';
import { describeAnalysis, fileContentOf } from './importSteps';

function importApi() {
  const { host, catalog } = createCompany();
  return new FakeImportApi({ host, catalogApi: catalog.api, appTitle: 'Import API app' });
}

describe('the steps of an import', () => {
  it('describes a file that is new, and one that the catalog reads', async () => {
    const api = importApi();
    expect(describeAnalysis(await api.analyzeUrl(examples[0].url))).toBe(
      'Catalog files: 1. Entities: 2. Files that the catalog reads already: 0.',
    );
    expect(describeAnalysis(await api.analyzeUrl(examples[1].url))).toBe(
      'Catalog files: 1. Entities: 1. Files that the catalog reads already: 1.',
    );
  });

  it('rejects a file with a mistake and an address that is no repository', async () => {
    const api = importApi();
    await expect(api.analyzeUrl(examples[2].url)).rejects.toThrow();
    await expect(api.analyzeUrl('https://git.example.com/shop/nothing')).rejects.toThrow(
      'This URL was not recognized as a repository',
    );
  });

  it('opens a pull request for a repository without a catalog file', async () => {
    const api = importApi();
    const result = await api.analyzeUrl(examples[3].url);
    expect(describeAnalysis(result)).toBe(
      'A github repository without a catalog file. Suggested entities: recommendations.',
    );
    if (result.type !== 'repository') {
      throw new Error('Expected a repository');
    }

    const fileContent = fileContentOf(result.generatedEntities, 'team-backend');
    expect(fileContent).toContain('name: recommendations');
    expect(fileContent).toContain('owner: team-backend');

    const { title, body } = await api.preparePullRequest();
    expect(title).toBe('Add catalog-info.yaml config file');
    await expect(
      api.submitPullRequest({ repositoryUrl: result.url, fileContent, title, body }),
    ).resolves.toEqual({
      link: 'https://git.example.com/shop/recommendations/pull/1',
      location: 'https://git.example.com/shop/recommendations/blob/main/catalog-info.yaml',
    });

    // Without an owner the catalog does not accept the component, and no pull request opens.
    await expect(
      api.submitPullRequest({
        repositoryUrl: result.url,
        fileContent: fileContentOf(result.generatedEntities, ''),
        title,
        body,
      }),
    ).rejects.toThrow();
  });

  it('joins the entities of a file with three dashes', () => {
    const entity = { apiVersion: 'v1', kind: 'Component', metadata: { name: 'a' } };
    expect(fileContentOf([entity, entity], 'team-web').split('---\n')).toHaveLength(2);
  });
});
