import type { JsonObject, JsonValue } from '@backstage/types';

function isObject(value: JsonValue): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEmpty(value: JsonValue): boolean {
  return Array.isArray(value)
    ? value.length === 0
    : isObject(value) && Object.keys(value).length === 0;
}

function scalar(value: JsonValue): string {
  if (Array.isArray(value)) return '[]';
  if (isObject(value)) return '{}';
  // YAML keeps `@` and the backtick for itself: a value can't start with them without quotes.
  if (typeof value === 'string' && /^[@`]/.test(value)) return `'${value}'`;
  return String(value);
}

function lines(value: JsonValue, indent: string): string[] {
  if (Array.isArray(value) && value.length > 0) {
    return value.flatMap((item) => {
      const [first = '', ...rest] = lines(item, `${indent}  `);
      // The first line of an item starts after the dash, the others are indented below it.
      return [`${indent}- ${first.trimStart()}`, ...rest];
    });
  }
  if (isObject(value) && !isEmpty(value)) {
    return Object.entries(value).flatMap(([key, item = null]) =>
      (Array.isArray(item) || isObject(item)) && !isEmpty(item)
        ? [`${indent}${key}:`, ...lines(item, `${indent}  `)]
        : [`${indent}${key}: ${scalar(item)}`],
    );
  }
  return [`${indent}${scalar(value)}`];
}

/**
 * Writes a part of the config of an app the way it looks in an `app-config.yaml`. Only for
 * the values of the posts: strings are written without quotes, but for the ones that start
 * with a character that YAML reserves, like the name of a package with a scope.
 */
export function toYaml(config: JsonObject): string {
  return lines(config, '').join('\n');
}
