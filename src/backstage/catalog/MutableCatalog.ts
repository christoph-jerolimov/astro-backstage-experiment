import type { CatalogApi } from '@backstage/catalog-client';
import { stringifyEntityRef, type Entity } from '@backstage/catalog-model';
import { addRelations } from '../portal/addRelations';
import { BrowserCatalogClient } from './BrowserCatalogClient';

/**
 * A catalog in the browser that can get new entities while its app runs, as the catalog
 * backend does when a location is registered. It keeps the entities as their files have
 * them, and makes the relations of all of them again after every change.
 */
export class MutableCatalog {
  #sources: Entity[];
  #client: BrowserCatalogClient;

  constructor(sources: Entity[]) {
    this.#sources = sources;
    this.#client = new BrowserCatalogClient({ entities: addRelations(sources) });
  }

  /**
   * The client for the catalog API of an app. It always answers from the current entities:
   * every call goes to the client of the latest change.
   */
  readonly api = new Proxy({} as CatalogApi, {
    get:
      (_, method: keyof CatalogApi) =>
      (...args: unknown[]) => {
        const client = this.#client;
        return Reflect.apply(client[method], client, args);
      },
  });

  /** Adds entities. An entity replaces one with the same kind, namespace and name. */
  register(entities: Entity[]) {
    const refs = new Set(entities.map((entity) => stringifyEntityRef(entity)));
    this.#sources = [
      ...this.#sources.filter((entity) => !refs.has(stringifyEntityRef(entity))),
      ...entities,
    ];
    this.#client = new BrowserCatalogClient({ entities: addRelations(this.#sources) });
  }

  /** Removes the entities with these refs, and the relations of the others to them. */
  remove(entityRefs: string[]) {
    const refs = new Set(entityRefs);
    this.#sources = this.#sources.filter((entity) => !refs.has(stringifyEntityRef(entity)));
    this.#client = new BrowserCatalogClient({ entities: addRelations(this.#sources) });
  }
}
