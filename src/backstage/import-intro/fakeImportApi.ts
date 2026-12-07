import type { CatalogApi } from '@backstage/catalog-client';
import type { Entity } from '@backstage/catalog-model';
import type { AnalyzeResult, CatalogImportApi } from '@backstage/plugin-catalog-import';
import { parseAllDocuments } from 'yaml';
import { CATALOG_FILE, type CodeHost } from './codeHost';

/**
 * The API of the import page, for a code host in the browser. It does what the client of the
 * plugin does with the catalog backend and GitHub:
 *
 * - For the address of a YAML file, it asks the catalog to read the file without registering
 *   it, and answers with the entities.
 * - For the address of a repository, it looks for a `catalog-info.yaml`. Without one, it
 *   suggests an entity, and the page offers to open a pull request with it.
 */
export class FakeImportApi implements CatalogImportApi {
  #host: CodeHost;
  #catalogApi: CatalogApi;
  #appTitle: string;

  constructor(options: { host: CodeHost; catalogApi: CatalogApi; appTitle: string }) {
    this.#host = options.host;
    this.#catalogApi = options.catalogApi;
    this.#appTitle = options.appTitle;
  }

  async #analyzeFile(url: string) {
    const location = await this.#catalogApi.addLocation({ type: 'url', target: url, dryRun: true });
    return {
      exists: location.exists,
      target: location.location.target,
      entities: location.entities.map((entity) => ({
        kind: entity.kind,
        namespace: entity.metadata.namespace ?? 'default',
        name: entity.metadata.name,
      })),
    };
  }

  async analyzeUrl(url: string): Promise<AnalyzeResult> {
    if (new URL(url).pathname.match(/\.ya?ml$/)) {
      return { type: 'locations', locations: [await this.#analyzeFile(url)] };
    }

    const repository = this.#host.repositoryOf(url);
    if (!repository) {
      throw new Error(
        `This URL was not recognized as a repository of the code host. You could try to paste the full URL to a ${CATALOG_FILE} file instead.`,
      );
    }

    const files = this.#host.catalogFilesOf(repository);
    if (files.length > 0) {
      return {
        type: 'locations',
        locations: await Promise.all(files.map((file) => this.#analyzeFile(file))),
      };
    }

    // The catalog backend suggests an entity with the name of the repository.
    return {
      type: 'repository',
      integrationType: 'github',
      url: repository,
      generatedEntities: [
        {
          apiVersion: 'backstage.io/v1alpha1',
          kind: 'Component',
          metadata: { name: repository.split('/').pop()! },
          spec: { type: 'other', lifecycle: 'unknown' },
        },
      ],
    };
  }

  async preparePullRequest() {
    return {
      title: `Add ${CATALOG_FILE} config file`,
      body: `This pull request adds a **Backstage entity metadata file** to this repository so that the component can be added to the ${this.#appTitle} software catalog.\n\nAfter this pull request is merged, the component will become available.`,
    };
  }

  async submitPullRequest(options: {
    repositoryUrl: string;
    fileContent: string;
    title: string;
    body: string;
  }) {
    // The page of the plugin checks the entities before it opens the pull request.
    for (const document of parseAllDocuments(options.fileContent)) {
      const response = await this.#catalogApi.validateEntity(
        document.toJS() as Entity,
        `url:${options.repositoryUrl}`,
      );
      if (!response.valid) {
        throw new Error(response.errors[0].message);
      }
    }
    return this.#host.openPullRequest({
      repository: options.repositoryUrl,
      title: options.title,
      fileContent: options.fileContent,
    });
  }
}
