import type { Entity } from '@backstage/catalog-model';
import type { JsonObject, JsonValue } from '@backstage/types';
import { addRelations } from '../portal/addRelations';
import { parseCatalog } from '../portal/parseCatalog';

/** The kinds that the catalog takes from a location when the config has no `catalog.rules`. */
export const DEFAULT_KINDS = ['Component', 'API', 'Location'];

export interface CatalogFromConfig {
  entities: Entity[];
  /** What became of every location, as a sentence. */
  report: string[];
}

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** The kinds that a list of rules allows: `- allow: [User, Group]`. */
function allowedBy(rules: JsonValue | undefined): string[] {
  if (!Array.isArray(rules)) return [];
  return rules.flatMap((rule) =>
    isObject(rule) && Array.isArray(rule.allow) ? rule.allow.map((kind) => String(kind)) : [],
  );
}

/**
 * Does what the catalog backend does with `catalog.locations`: it reads the file of every
 * location, and takes the entities whose kind a rule allows. `catalog.rules` is for all
 * locations, `rules` of a location is for that one in addition.
 *
 * @param repository - the files that the locations can name, by their path
 */
export function catalogFromConfig(
  config: JsonObject,
  repository: Record<string, string>,
): CatalogFromConfig {
  const catalog = isObject(config.catalog) ? config.catalog : {};
  const general = catalog.rules === undefined ? DEFAULT_KINDS : allowedBy(catalog.rules);
  const locations = Array.isArray(catalog.locations) ? catalog.locations : [];
  const entities: Entity[] = [];
  const report: string[] = [];

  for (const location of locations) {
    if (!isObject(location) || typeof location.target !== 'string') continue;
    const { type, target } = location;
    if (type !== 'file') {
      report.push(`${target}: this catalog reads only locations of the type file.`);
      continue;
    }
    const text = repository[target.replace(/^\.\//, '')];
    if (text === undefined) {
      report.push(`${target}: the file does not exist.`);
      continue;
    }
    const allowed = [...general, ...allowedBy(location.rules)].map((kind) => kind.toLowerCase());
    const refused = new Set<string>();
    let taken = 0;
    for (const entity of parseCatalog(text)) {
      if (allowed.includes(entity.kind.toLowerCase())) {
        entities.push(entity);
        taken += 1;
      } else {
        refused.add(entity.kind);
      }
    }
    report.push(
      refused.size === 0
        ? `${target}: ${taken} ${taken === 1 ? 'entity' : 'entities'}.`
        : `${target}: ${taken} ${taken === 1 ? 'entity' : 'entities'}. ` +
            `No rule allows the kind ${[...refused].join(', ')} from this location.`,
    );
  }
  return { entities: addRelations(entities), report };
}
