import type { JsonObject, JsonValue } from '@backstage/types';
import { parse } from 'yaml';

/** A config file as the backend finds it: its name and its text. */
export interface ConfigFile {
  name: string;
  text: string;
}

export interface LoadedConfig {
  /** The config of all files as one object. A later file wins over an earlier one. */
  data: JsonObject;
  /** Values that are missing because a variable of the environment is not set. */
  missing: { file: string; path: string; variables: string[] }[];
}

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Replaces `${NAME}` in a text with variables of the environment, as the config loader of
 * Backstage does: `${NAME:-fallback}` has a value for a variable that is not set, and `$${`
 * is a `${` that stays. When one variable has no value, the whole text has none.
 */
export function substitute(
  text: string,
  env: Record<string, string>,
): { value: string | undefined; unset: string[] } {
  const parts: (string | undefined)[] = text.split(/(\$?\$\{[^{}]*\})/);
  const unset: string[] = [];
  for (let index = 1; index < parts.length; index += 2) {
    const part = parts[index]!;
    if (part.startsWith('$$')) {
      parts[index] = part.slice(1);
      continue;
    }
    const separator = part.indexOf(':-');
    const name = part.slice(2, separator > -1 ? separator : -1).trim();
    const fallback = separator > -1 ? part.slice(separator + 2, -1).trim() : '';
    parts[index] = env[name]?.trim() || fallback || undefined;
    if (parts[index] === undefined) unset.push(name);
  }
  return { value: unset.length > 0 ? undefined : parts.join(''), unset };
}

/** Reads the lines of a `.env` file: `NAME=value`, with `#` for comments. */
export function parseEnv(text: string): Record<string, string> {
  const env: Record<string, string> = {};
  for (const line of text.split('\n')) {
    const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=(.*)$/.exec(line);
    if (match) env[match[1]] = match[2].trim();
  }
  return env;
}

/** Objects are merged key by key. Everything else, a list too, is replaced as a whole. */
export function merge(base: JsonObject, over: JsonObject): JsonObject {
  const merged: JsonObject = { ...base };
  for (const [key, value] of Object.entries(over)) {
    const earlier = merged[key];
    merged[key] = isObject(earlier) && isObject(value) ? merge(earlier, value) : value;
  }
  return merged;
}

/**
 * Loads config files as the backend does when it starts: every file is parsed, the variables
 * of the environment are filled in, and the files are merged in their order. Throws for a
 * file that is not YAML, or that is not an object.
 */
export function loadConfig(files: ConfigFile[], env: Record<string, string>): LoadedConfig {
  const missing: LoadedConfig['missing'] = [];
  let data: JsonObject = {};

  for (const file of files) {
    let parsed: unknown;
    try {
      parsed = parse(file.text);
    } catch (error) {
      throw new Error(`${file.name} is not YAML: ${(error as Error).message.split('\n')[0]}`);
    }
    // A file with only comments is an empty config.
    if (parsed === null || parsed === undefined) continue;
    if (!isObject(parsed)) {
      throw new Error(`${file.name} must have keys at its top, like "app:"`);
    }

    const filled = (value: JsonValue, path: string): JsonValue | undefined => {
      if (typeof value === 'string') {
        const result = substitute(value, env);
        if (result.value === undefined) {
          missing.push({ file: file.name, path, variables: result.unset });
        }
        return result.value;
      }
      if (Array.isArray(value)) {
        // An element without a value is left out of its list.
        return value
          .map((element, index) => filled(element, `${path}[${index}]`))
          .filter((element): element is JsonValue => element !== undefined);
      }
      if (isObject(value)) {
        const result: JsonObject = {};
        for (const [key, inner] of Object.entries(value)) {
          const innerPath = path ? `${path}.${key}` : key;
          const innerValue = inner === undefined ? undefined : filled(inner, innerPath);
          // A key without a value is left out, as if nobody had written it.
          if (innerValue !== undefined) result[key] = innerValue;
        }
        return result;
      }
      return value;
    };

    data = merge(data, filled(parsed, '') as JsonObject);
  }
  return { data, missing };
}
