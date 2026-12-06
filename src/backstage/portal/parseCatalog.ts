import type { Entity } from '@backstage/catalog-model';
import { parseAllDocuments } from 'yaml';

/**
 * Reads the entities of a `catalog-info.yaml`. A file can have more than one entity, with a
 * line of three dashes between them. Throws for text that is not YAML, and for a document
 * that can't be an entity.
 */
export function parseCatalog(text: string): Entity[] {
  return (
    parseAllDocuments(text)
      .map((document) => {
        if (document.errors.length > 0) {
          throw new Error(document.errors[0].message);
        }
        return document.toJS() as Partial<Entity> | null;
      })
      // A file that ends with three dashes has an empty document at its end.
      .filter((entity) => entity !== null)
      .map((entity, index) => {
        const where = `Entity ${index + 1}`;
        if (typeof entity !== 'object' || entity === null || Array.isArray(entity)) {
          throw new Error(`${where} must be an object with apiVersion, kind and metadata`);
        }
        for (const key of ['apiVersion', 'kind'] as const) {
          if (typeof entity[key] !== 'string' || entity[key] === '') {
            throw new Error(`${where} needs a text for ${key}`);
          }
        }
        const name = entity.metadata?.name;
        if (typeof name !== 'string' || !/^[A-Za-z0-9]([-_.A-Za-z0-9]*[A-Za-z0-9])?$/.test(name)) {
          throw new Error(
            `${where} needs a metadata.name of letters, digits and the characters - _ .`,
          );
        }
        return {
          ...entity,
          // The catalog fills in the namespace of an entity that has none.
          metadata: { namespace: 'default', ...entity.metadata },
        } as Entity;
      })
  );
}
