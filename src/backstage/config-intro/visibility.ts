import type { JsonObject, JsonValue } from '@backstage/types';

export type Visibility = 'frontend' | 'backend' | 'secret';

/**
 * Who may see a value of the config. Every package of Backstage has a schema for its keys,
 * and the schema says which ones the browser gets. These are the rules of the real schemas
 * for the keys of this post. A key without a rule is for the backend only.
 *
 * A star stands for one key or one index, a rule with `deep` is for everything below its
 * path.
 */
const rules: { path: string; visibility: Visibility; deep?: boolean }[] = [
  { path: 'app.title', visibility: 'frontend' },
  { path: 'app.baseUrl', visibility: 'frontend' },
  { path: 'app.support', visibility: 'frontend', deep: true },
  { path: 'app.extensions', visibility: 'frontend', deep: true },
  { path: 'organization.name', visibility: 'frontend' },
  { path: 'backend.baseUrl', visibility: 'frontend' },
  { path: 'backend.database.connection', visibility: 'secret', deep: true },
  { path: 'integrations.github.*.host', visibility: 'frontend' },
  { path: 'integrations.github.*.token', visibility: 'secret' },
  { path: 'permission.enabled', visibility: 'frontend' },
  { path: 'techdocs.builder', visibility: 'frontend' },
];

const matches = (rule: string[], path: string[]) =>
  rule.length === path.length && rule.every((part, index) => part === '*' || part === path[index]);

/** The visibility of the value at a path, like `['integrations', 'github', '0', 'token']`. */
export function visibilityOf(path: string[]): Visibility {
  for (const rule of rules) {
    const parts = rule.path.split('.');
    if (matches(parts, rule.deep ? path.slice(0, parts.length) : path)) {
      return rule.visibility;
    }
  }
  return 'backend';
}

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** A config without the values that a function leaves out, and without what is empty then. */
function pick(
  data: JsonObject,
  keep: (value: JsonValue, visibility: Visibility) => JsonValue | undefined,
): JsonObject {
  const visit = (value: JsonValue, path: string[]): JsonValue | undefined => {
    if (Array.isArray(value)) {
      const elements = value
        .map((element, index) => visit(element, [...path, String(index)]))
        .filter((element): element is JsonValue => element !== undefined);
      return elements.length > 0 ? elements : undefined;
    }
    if (isObject(value)) {
      const result: JsonObject = {};
      for (const [key, inner] of Object.entries(value)) {
        const kept = inner === undefined ? undefined : visit(inner, [...path, key]);
        if (kept !== undefined) result[key] = kept;
      }
      return Object.keys(result).length > 0 ? result : undefined;
    }
    return keep(value, visibilityOf(path));
  };
  return (visit(data, []) as JsonObject | undefined) ?? {};
}

/** The part of a config that the app in the browser gets: only what the schemas allow. */
export function frontendConfig(data: JsonObject): JsonObject {
  return pick(data, (value, visibility) => (visibility === 'frontend' ? value : undefined));
}

/** What a secret looks like in a list of the config: the value is never shown. */
export const SECRET = '<secret>';

/** The part of a config that only the backend has, with a placeholder for every secret. */
export function backendConfig(data: JsonObject): JsonObject {
  return pick(data, (value, visibility) => {
    if (visibility === 'frontend') return undefined;
    return visibility === 'secret' ? SECRET : value;
  });
}
