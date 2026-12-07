import { describe, expect, it } from 'vitest';
import { catalogFileUrl, CodeHost, repositoryUrl } from './codeHost';
import { FakeImportApi } from './fakeImportApi';
import { withLocation } from './importCatalog';
import { createCompany, examples } from './importExamples';

const payments = catalogFileUrl(repositoryUrl('payments'));
const shopFrontend = catalogFileUrl(repositoryUrl('shop-frontend'));
const newsletter = catalogFileUrl(repositoryUrl('newsletter'));
const recommendations = repositoryUrl('recommendations');

const newComponent = [
  'apiVersion: backstage.io/v1alpha1',
  'kind: Component',
  'metadata:',
  '  name: recommendations',
  'spec:',
  '  type: other',
  '  lifecycle: unknown',
  '  owner: team-web',
].join('\n');

function company() {
  const { host, catalog } = createCompany();
  const importApi = new FakeImportApi({ host, catalogApi: catalog.api, appTitle: 'Shop portal' });
  const names = async () =>
    (await catalog.api.getEntities({ filter: { kind: ['Component', 'API'] } })).items
      .map((entity) => entity.metadata.name)
      .sort();
  return { host, catalog, importApi, names };
}

describe('the code host', () => {
  it('has repositories with and without a catalog file', () => {
    const host = new CodeHost({ a: 'kind: Component', b: undefined });

    expect(host.read(catalogFileUrl(repositoryUrl('a')))).toBe('kind: Component');
    expect(host.read(catalogFileUrl(repositoryUrl('b')))).toBeUndefined();
    expect(host.repositoryOf(`${repositoryUrl('b')}/`)).toBe(repositoryUrl('b'));
    expect(host.repositoryOf(repositoryUrl('c'))).toBeUndefined();
    expect(host.catalogFilesOf(repositoryUrl('a'))).toEqual([catalogFileUrl(repositoryUrl('a'))]);
    expect(host.catalogFilesOf(repositoryUrl('b'))).toEqual([]);
  });

  it('adds the file of a pull request when the pull request is merged', () => {
    const host = new CodeHost({ b: undefined });
    const file = catalogFileUrl(repositoryUrl('b'));
    let changes = 0;
    host.subscribe(() => (changes += 1));

    const opened = host.openPullRequest({
      repository: repositoryUrl('b'),
      title: 'Add the file',
      fileContent: 'kind: Component',
    });

    expect(opened).toEqual({ link: `${repositoryUrl('b')}/pull/1`, location: file });
    expect(host.isAwaited(file)).toBe(true);
    expect(host.read(file)).toBeUndefined();

    host.merge(1);

    expect(host.read(file)).toBe('kind: Component');
    expect(host.isAwaited(file)).toBe(false);
    expect(host.getState().pullRequests.map((pullRequest) => pullRequest.merged)).toEqual([true]);
    expect(changes).toBe(2);
    expect(() => host.merge(1)).toThrow('There is no open pull request 1');
  });

  it('opens no pull request for a repository that it does not have', () => {
    const host = new CodeHost({});

    expect(() =>
      host.openPullRequest({ repository: repositoryUrl('x'), title: '', fileContent: '' }),
    ).toThrow('There is no repository');
  });
});

describe('the catalog with locations', () => {
  it('starts with the three files that are registered', async () => {
    const { catalog, names } = company();

    expect(catalog.getLocations()).toHaveLength(3);
    expect(await names()).toEqual(['invoice-worker', 'orders-api', 'shop-api', 'shop-frontend']);
  });

  it('reads a file for a dry run, and remembers nothing', async () => {
    const { catalog, names } = company();

    const response = await catalog.api.addLocation({ type: 'url', target: payments, dryRun: true });

    expect(response.exists).toBe(false);
    expect(response.location.target).toBe(payments);
    expect(response.entities.map((entity) => entity.metadata.name)).toEqual([
      'payments',
      'payments-api',
    ]);
    expect(catalog.getLocations()).toHaveLength(3);
    expect(await names()).not.toContain('payments');
  });

  it('registers a location with its entities and their relations', async () => {
    const { catalog, names } = company();
    let changes = 0;
    catalog.subscribe(() => (changes += 1));

    await catalog.api.addLocation({ type: 'url', target: payments });

    expect(catalog.getLocations()).toContain(payments);
    expect(changes).toBe(1);
    expect(await names()).toContain('payments');
    const entity = await catalog.api.getEntityByRef('component:default/payments');
    expect(entity?.metadata.annotations?.['backstage.io/managed-by-location']).toBe(
      `url:${payments}`,
    );
    expect(entity?.relations).toContainEqual({
      type: 'ownedBy',
      targetRef: 'group:default/team-backend',
    });
  });

  it('says that a location exists', async () => {
    const { catalog } = company();

    const response = await catalog.api.addLocation({
      type: 'url',
      target: shopFrontend,
      dryRun: true,
    });

    expect(response.exists).toBe(true);
  });

  it('refuses a file that is not there, and a file with a mistake', async () => {
    const { catalog } = company();

    await expect(
      catalog.api.addLocation({ type: 'url', target: catalogFileUrl(recommendations) }),
    ).rejects.toThrow('404 Not Found');
    await expect(catalog.api.addLocation({ type: 'url', target: newsletter })).rejects.toThrow(
      "Component newsletter: /spec must have required property 'owner'",
    );
    expect(catalog.getLocations()).toHaveLength(3);
  });

  it('finds a location by the annotation of its entities', async () => {
    const { catalog } = company();
    const entity = await catalog.api.getEntityByRef('component:default/shop-frontend');
    const locationRef = entity?.metadata.annotations?.['backstage.io/managed-by-origin-location'];

    expect(await catalog.api.getLocationByRef(locationRef!)).toMatchObject({
      type: 'url',
      target: shopFrontend,
    });
    expect(await catalog.api.getLocationByRef(`url:${payments}`)).toBeUndefined();
  });

  it('unregisters a location with all entities of its file', async () => {
    const { catalog, names } = company();
    await catalog.api.addLocation({ type: 'url', target: payments });
    let changes = 0;
    catalog.subscribe(() => (changes += 1));

    const location = await catalog.api.getLocationByRef(`url:${payments}`);
    await catalog.api.removeLocationById(location!.id);

    expect(catalog.getLocations()).not.toContain(payments);
    expect(catalog.getLocations()).toHaveLength(3);
    expect(changes).toBe(1);
    expect(await names()).toEqual(['invoice-worker', 'orders-api', 'shop-api', 'shop-frontend']);
    const owner = await catalog.api.getEntityByRef('group:default/team-backend');
    expect(owner?.relations?.map((relation) => relation.targetRef)).not.toContain(
      'component:default/payments',
    );
  });

  it('removes one entity, and reads it again with the next refresh', async () => {
    const { catalog, names } = company();
    await catalog.api.addLocation({ type: 'url', target: payments });
    const entity = await catalog.api.getEntityByRef('api:default/payments-api');

    await catalog.api.removeEntityByUid(entity!.metadata.uid!);

    expect(await names()).not.toContain('payments-api');
    expect(await names()).toContain('payments');
    expect(catalog.getLocations()).toContain(payments);

    await catalog.refresh();

    expect(await names()).toContain('payments-api');
  });

  it('adds the links to the source to an entity', () => {
    const entity = withLocation(
      { apiVersion: 'backstage.io/v1alpha1', kind: 'Component', metadata: { name: 'payments' } },
      payments,
    );

    expect(entity.metadata.annotations).toMatchObject({
      'backstage.io/view-url': payments,
      'backstage.io/edit-url': `${repositoryUrl('payments')}/edit/main/catalog-info.yaml`,
      'backstage.io/source-location': `url:${repositoryUrl('payments')}/tree/main/`,
    });
  });
});

describe('the import API', () => {
  it('finds the entities of a file', async () => {
    const { importApi } = company();

    expect(await importApi.analyzeUrl(payments)).toEqual({
      type: 'locations',
      locations: [
        {
          exists: false,
          target: payments,
          entities: [
            { kind: 'Component', namespace: 'default', name: 'payments' },
            { kind: 'API', namespace: 'default', name: 'payments-api' },
          ],
        },
      ],
    });
  });

  it('finds the file of a repository', async () => {
    const { importApi } = company();

    const result = await importApi.analyzeUrl(repositoryUrl('shop-frontend'));

    expect(result).toMatchObject({
      type: 'locations',
      locations: [{ exists: true, target: shopFrontend }],
    });
  });

  it('suggests a component for a repository without a file', async () => {
    const { importApi } = company();

    expect(await importApi.analyzeUrl(recommendations)).toEqual({
      type: 'repository',
      integrationType: 'github',
      url: recommendations,
      generatedEntities: [
        {
          apiVersion: 'backstage.io/v1alpha1',
          kind: 'Component',
          metadata: { name: 'recommendations' },
          spec: { type: 'other', lifecycle: 'unknown' },
        },
      ],
    });
  });

  it('knows no repositories of other hosts', async () => {
    const { importApi } = company();

    await expect(importApi.analyzeUrl('https://example.org/some/repository')).rejects.toThrow(
      'This URL was not recognized as a repository of the code host',
    );
  });

  it('opens no pull request for a file with a mistake', async () => {
    const { importApi, host } = company();

    await expect(
      importApi.submitPullRequest({
        repositoryUrl: recommendations,
        fileContent: newComponent.replace('  owner: team-web', ''),
        title: 'Add the file',
        body: '',
      }),
    ).rejects.toThrow("must have required property 'owner'");
    expect(host.getState().pullRequests).toEqual([]);
  });

  it('registers the file of a pull request before it is there, and reads it after the merge', async () => {
    const { importApi, host, catalog, names } = company();

    const { link, location } = await importApi.submitPullRequest({
      repositoryUrl: recommendations,
      fileContent: newComponent,
      title: 'Add the file',
      body: '',
    });
    expect(link).toBe(`${recommendations}/pull/1`);

    // The page registers the location at once. It has no entities so far.
    const response = await catalog.api.addLocation({ type: 'url', target: location });
    expect(response.entities).toEqual([]);
    expect(catalog.getLocations()).toContain(location);
    expect(await names()).not.toContain('recommendations');

    host.merge(1);
    await catalog.refresh();

    expect(await names()).toContain('recommendations');
  });

  it('has an example for every case of the post', async () => {
    const { importApi } = company();
    const results = await Promise.all(
      examples.map((example) =>
        importApi.analyzeUrl(example.url).then(
          (result) =>
            result.type === 'locations'
              ? `locations, exists: ${result.locations[0].exists}`
              : result.type,
          () => 'error',
        ),
      ),
    );

    expect(results).toEqual([
      'locations, exists: false',
      'locations, exists: true',
      'error',
      'repository',
    ]);
  });
});
