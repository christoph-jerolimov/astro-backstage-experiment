import type {
  AddLocationRequest,
  AddLocationResponse,
  CatalogApi,
  Location,
  ValidateEntityResponse,
} from '@backstage/catalog-client';
import { stringifyEntityRef, type Entity } from '@backstage/catalog-model';
import { MutableCatalog } from '../catalog/MutableCatalog';
import { parseCatalog } from '../portal/parseCatalog';
import { validateEntity } from '../portal/validateEntity';
import type { CodeHost } from './codeHost';

/**
 * What the catalog adds to an entity that it read from a file: where the file is. The entity
 * page makes its links "View source" and "Edit" from these annotations.
 */
export function withLocation(entity: Entity, target: string): Entity {
  return {
    ...entity,
    metadata: {
      ...entity.metadata,
      // The catalog gives every entity an ID of its own.
      uid: `uid-of-${stringifyEntityRef(entity)}`,
      annotations: {
        ...entity.metadata.annotations,
        'backstage.io/managed-by-location': `url:${target}`,
        'backstage.io/managed-by-origin-location': `url:${target}`,
        'backstage.io/view-url': target,
        'backstage.io/edit-url': target.replace('/blob/', '/edit/'),
        'backstage.io/source-location': `url:${target.replace(/\/blob\/(.+)\/[^/]+$/, '/tree/$1/')}`,
      },
    },
  };
}

/** A location as the catalog API answers it. */
function locationOf(target: string): Location {
  const id = `location-${target}`;
  return { id, type: 'url', target, entityRef: `location:default/${id}` };
}

/**
 * A catalog that registers locations, as the catalog backend does. A location is the address
 * of a file. The catalog remembers the address, reads the file, checks its entities, and
 * reads the file again later.
 */
export class ImportCatalog {
  #host: CodeHost;
  #catalog: MutableCatalog;
  #locations: string[];
  /** The refs of the entities that the catalog read from each location. */
  #entitiesOf = new Map<string, string[]>();
  #listeners = new Set<() => void>();

  /** The files of `registered` are locations of the catalog from the start. */
  constructor(options: { host: CodeHost; entities: Entity[]; registered: string[] }) {
    this.#host = options.host;
    this.#catalog = new MutableCatalog(options.entities);
    this.#locations = [];
    for (const target of options.registered) {
      this.#locations = [...this.#locations, target];
      this.#register(target, this.#readSync(target));
    }
  }

  readonly subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  /** The addresses that the catalog reads, in the order in which they were registered. */
  readonly getLocations = () => this.#locations;

  #register(target: string, entities: Entity[]) {
    this.#entitiesOf.set(
      target,
      entities.map((entity) => stringifyEntityRef(entity)),
    );
    this.#catalog.register(entities);
  }

  /** Parses the file of a location. Throws for a missing file and for text that is no YAML. */
  #readSync(target: string): Entity[] {
    const text = this.#host.read(target);
    if (text === undefined) {
      throw new Error(`Unable to read ${target}: 404 Not Found`);
    }
    return parseCatalog(text).map((entity) => withLocation(entity, target));
  }

  /** The entities of a file, checked with the rules of the catalog. */
  async #read(target: string): Promise<Entity[]> {
    const entities = this.#readSync(target);
    if (entities.length === 0) {
      throw new Error(`The file ${target} has no entities`);
    }
    for (const entity of entities) {
      await validateEntity(entity);
    }
    return entities;
  }

  /**
   * With `dryRun`, the catalog reads the file and answers with its entities, and remembers
   * nothing. Without, it registers the location and its entities.
   *
   * A file that a pull request is about to add can be registered before it exists. The
   * location has no entities until the pull request is merged and the catalog reads again.
   */
  async addLocation(request: AddLocationRequest): Promise<AddLocationResponse> {
    const { target, dryRun } = request;
    const exists = this.#locations.includes(target);
    const location = locationOf(target);

    if (!dryRun && this.#host.read(target) === undefined && this.#host.isAwaited(target)) {
      this.#remember(target);
      return { location, entities: [], exists };
    }

    const entities = await this.#read(target);
    if (!dryRun) {
      this.#remember(target);
      this.#register(target, entities);
    }
    return { location, entities, exists };
  }

  #remember(target: string) {
    if (!this.#locations.includes(target)) {
      this.#locations = [...this.#locations, target];
      this.#listeners.forEach((listener) => listener());
    }
  }

  /** The location of an annotation like `url:https://…`, if the catalog has it. */
  getLocationByRef(locationRef: string) {
    const target = locationRef.replace(/^url:/, '');
    return this.#locations.includes(target) ? locationOf(target) : undefined;
  }

  /** Unregisters a location: the catalog forgets the address and all entities of its file. */
  removeLocationById(id: string) {
    const target = id.replace(/^location-/, '');
    this.#catalog.remove(this.#entitiesOf.get(target) ?? []);
    this.#entitiesOf.delete(target);
    this.#locations = this.#locations.filter((location) => location !== target);
    this.#listeners.forEach((listener) => listener());
  }

  /** Removes one entity. Its location stays, so the next read brings the entity back. */
  async removeEntityByUid(uid: string) {
    const { items } = await this.#catalog.api.getEntities({ filter: { 'metadata.uid': uid } });
    this.#catalog.remove(items.map((entity) => stringifyEntityRef(entity)));
  }

  /**
   * Reads all locations again. The catalog backend does this on its own, every few minutes.
   * A file that is missing or wrong is skipped, the entities of its last read stay.
   */
  async refresh(): Promise<void> {
    for (const target of this.#locations) {
      try {
        this.#register(target, await this.#read(target));
      } catch {
        // The catalog backend logs the error, and shows it on the page of the entity.
      }
    }
  }

  async validateEntity(entity: Entity): Promise<ValidateEntityResponse> {
    try {
      await validateEntity({
        ...entity,
        metadata: { namespace: 'default', ...entity.metadata },
      });
      return { valid: true };
    } catch (error) {
      return { valid: false, errors: [{ name: 'InputError', message: (error as Error).message }] };
    }
  }

  /** The client for the catalog API of an app. */
  readonly api = new Proxy({} as CatalogApi, {
    get: (_, method: keyof CatalogApi) => {
      switch (method) {
        case 'addLocation':
          return (request: AddLocationRequest) => this.addLocation(request);
        case 'refreshEntity':
          return () => this.refresh();
        case 'validateEntity':
          return (entity: Entity) => this.validateEntity(entity);
        case 'getLocationByRef':
          return async (locationRef: string) => this.getLocationByRef(locationRef);
        case 'removeLocationById':
          return async (id: string) => this.removeLocationById(id);
        case 'removeEntityByUid':
          return (uid: string) => this.removeEntityByUid(uid);
        default:
          return this.#catalog.api[method];
      }
    },
  });
}
