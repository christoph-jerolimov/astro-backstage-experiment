import type { JsonValue } from '@backstage/types';

function isObject(value: JsonValue): value is { [key: string]: JsonValue } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function lines(value: JsonValue, indent: string): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item) => {
      const [first = '', ...rest] = lines(item, `${indent}  `);
      // The first line of an item starts after the dash, the others are indented below it.
      return [`${indent}- ${first.trimStart()}`, ...rest];
    });
  }
  if (isObject(value)) {
    return Object.entries(value).flatMap(([key, item]) =>
      (Array.isArray(item) && item.length > 0) || (isObject(item) && Object.keys(item).length > 0)
        ? [`${indent}${key}:`, ...lines(item, `${indent}  `)]
        : [`${indent}${key}: ${scalar(item)}`],
    );
  }
  return [`${indent}${scalar(value)}`];
}

function scalar(value: JsonValue): string {
  if (Array.isArray(value)) return '[]';
  if (isObject(value)) return '{}';
  return String(value);
}

/**
 * Writes entries for `app.extensions` the way they look in an `app-config.yaml`. Only for the
 * values of this post: strings are written without quotes.
 */
export function toYaml(extensions: JsonValue[]): string {
  if (extensions.length === 0) {
    return 'app:\n  extensions: []';
  }
  return ['app:', '  extensions:', ...lines(extensions, '    ')].join('\n');
}
