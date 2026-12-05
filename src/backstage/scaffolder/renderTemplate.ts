import type { JsonObject, JsonValue } from '@backstage/types';

const EXPRESSION = /\$\{\{\s*([\w.]+)\s*\}\}/g;

function lookup(context: JsonObject, path: string): JsonValue | undefined {
  let value: JsonValue | undefined = context;
  for (const key of path.split('.')) {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
    value = value[key];
  }
  return value;
}

/**
 * Replaces expressions like `${{ parameters.name }}` in all strings of a value. The scaffolder
 * backend renders the steps and the output of a template with a template engine, this covers
 * the lookups that the templates of this blog use.
 */
export function renderTemplate(value: JsonValue, context: JsonObject): JsonValue {
  if (typeof value === 'string') {
    // A string that is one expression keeps the type of its value.
    const [only] = [...value.matchAll(EXPRESSION)];
    if (only && only[0] === value) return lookup(context, only[1]) ?? '';
    return value.replace(EXPRESSION, (_, path: string) => String(lookup(context, path) ?? ''));
  }
  if (Array.isArray(value)) return value.map((item) => renderTemplate(item, context));
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, renderTemplate(item ?? null, context)]),
    );
  }
  return value;
}
