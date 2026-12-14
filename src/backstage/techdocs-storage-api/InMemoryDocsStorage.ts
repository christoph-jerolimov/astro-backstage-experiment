import { stringifyEntityRef, type CompoundEntityRef } from '@backstage/catalog-model';
import { NotFoundError } from '@backstage/errors';
import type { SyncResult, TechDocsStorageApi } from '@backstage/plugin-techdocs-react';
import type { DocsPage } from '../techdocs/docs';
import { renderDocsPage } from '../techdocs/renderDocsPage';

export interface InMemoryDocsStorageOptions {
  /** The entity that has documentation, like `component:default/shop-api`. */
  entityRef: string;
  /** The Markdown pages of the documentation, as the build finds them. */
  pages: DocsPage[];
  /** The base URL of the TechDocs backend that this class stands in for. */
  apiOrigin: string;
  /** Where the stylesheet of the built pages really is, with a slash at the end. */
  filesUrl: string;
  /** How long a step of the build takes, in milliseconds. 500 by default. */
  stepDuration?: number;
}

/**
 * A TechDocs storage API that keeps the documentation of one entity in memory. Like a
 * backend with the `local` builder it has no pages until the first sync has built them.
 */
export class InMemoryDocsStorage implements TechDocsStorageApi {
  private built = false;
  private building?: Promise<void>;

  constructor(private readonly options: InMemoryDocsStorageOptions) {}

  async getApiOrigin() {
    return this.options.apiOrigin;
  }

  async getStorageUrl() {
    return `${this.options.apiOrigin}/static/docs`;
  }

  async getBuilder() {
    return 'local';
  }

  /** Returns the HTML of a built page. `path` is empty for the first page. */
  async getEntityDocs(entityId: CompoundEntityRef, path: string) {
    const name = path.replace(/\/$/, '');
    const page = this.options.pages.find((other) => other.path === name);
    if (!this.has(entityId) || !this.built || !page) {
      // The error of the client of TechDocs for a page that the storage does not have.
      throw new NotFoundError('Page not found. ');
    }
    const { kind, namespace, name: entity } = entityId;
    return renderDocsPage(page, this.options.pages, `/docs/${namespace}/${kind}/${entity}`);
  }

  /** Builds the documentation when it is not built, and says whether it did. */
  async syncEntityDocs(
    entityId: CompoundEntityRef,
    logHandler: (line: string) => void = () => {},
  ): Promise<SyncResult> {
    if (!this.has(entityId)) {
      throw new NotFoundError(`There is no documentation for ${stringifyEntityRef(entityId)}`);
    }
    if (this.built) return 'cached';

    // A second caller waits for the build that runs, it does not start another one.
    this.building ??= this.build(entityId, logHandler);
    await this.building;
    return 'updated';
  }

  private async build(entityId: CompoundEntityRef, log: (line: string) => void) {
    const steps = [
      `Step 1 of 3: preparing the files of ${stringifyEntityRef(entityId)}`,
      `Step 2 of 3: generating ${this.options.pages.length} pages`,
      'Step 3 of 3: publishing',
    ];
    for (const step of steps) {
      log(step);
      // A real build takes its time. The reader of TechDocs relies on that: it only loads
      // the page again when its first request is done before the sync.
      await new Promise((resolve) => setTimeout(resolve, this.options.stepDuration ?? 500));
    }
    this.built = true;
  }

  /** The URL of a file that a page links, like its stylesheet or an image. */
  async getBaseUrl(oldBaseUrl: string, _entityId: CompoundEntityRef, path: string) {
    // The links are relative to the folder of the page, so the base ends with a slash.
    const base = `${this.options.filesUrl}${path}`;
    return new URL(oldBaseUrl, base.endsWith('/') ? base : `${base}/`).toString();
  }

  private has(entityId: CompoundEntityRef) {
    return stringifyEntityRef(entityId) === this.options.entityRef;
  }
}
