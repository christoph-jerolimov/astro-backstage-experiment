import type { ConfigSchemaApi, ConfigSchemaResult } from '@backstage/plugin-config-schema';
import type { Observable } from '@backstage/types';
import type { Schema } from './schemas';

type Next = (result: ConfigSchemaResult) => void;

/**
 * A config schema API that keeps the schema in memory. The `StaticSchemaLoader` of the plugin
 * fetches a file once, this one has the schema from the start and can get another one later.
 */
export class MemoryConfigSchemaApi implements ConfigSchemaApi {
  private readonly subscribers = new Set<Next>();

  constructor(private schema?: Schema) {}

  /** Replaces the schema, all subscribers get the new one. */
  setSchema(schema?: Schema) {
    this.schema = schema;
    this.subscribers.forEach((next) => next({ schema }));
  }

  schema$(): Observable<ConfigSchemaResult> {
    const api = this;
    const observable: Observable<ConfigSchemaResult> = {
      [Symbol.observable]() {
        return observable;
      },
      subscribe(observerOrNext?: unknown) {
        const next: Next =
          typeof observerOrNext === 'function'
            ? (observerOrNext as Next)
            : (result) => (observerOrNext as { next?: Next } | undefined)?.next?.(result);
        api.subscribers.add(next);
        // A new subscriber gets the current schema at once, and does not wait for a change.
        next({ schema: api.schema });
        return {
          unsubscribe: () => void api.subscribers.delete(next),
          get closed() {
            return !api.subscribers.has(next);
          },
        };
      },
    };
    return observable;
  }
}
