import type { JsonObject, JsonValue } from '@backstage/types';

export type Visibility = 'frontend' | 'backend' | 'secret';

/**
 * A node of a config schema. The Backstage CLI makes a JSON schema like this out of the
 * `config.d.ts` of a package: the types become `type`, a key without a question mark is in
 * `required`, and the tags `@visibility` and `@deepVisibility` become two fields.
 */
export interface SchemaNode {
  type: 'object' | 'array' | 'string' | 'number' | 'boolean';
  properties?: Record<string, SchemaNode>;
  required?: string[];
  items?: SchemaNode;
  /** Who gets the value of this key. Without it: only the backend. */
  visibility?: Visibility;
  /** The same for this key and everything below it. */
  deepVisibility?: Visibility;
}

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * The part of a config that the app in the browser gets. The backend that serves the app
 * does this with the schemas of all installed packages: a value stays when its schema says
 * `frontend`. A key that no schema knows does not stay.
 */
export function frontendPart(data: JsonObject, schema: SchemaNode | undefined): JsonObject {
  const visit = (
    value: JsonValue | undefined,
    node: SchemaNode | undefined,
    deep: Visibility | undefined,
  ): JsonValue | undefined => {
    if (value === undefined || !node) {
      return undefined;
    }
    const below = node.deepVisibility ?? deep;
    if (Array.isArray(value)) {
      const elements = value
        .map((element) => visit(element, node.items, below))
        .filter((element): element is JsonValue => element !== undefined);
      return elements.length > 0 ? elements : undefined;
    }
    if (isObject(value)) {
      const kept: JsonObject = {};
      for (const [key, inner] of Object.entries(value)) {
        const result = visit(inner, node.properties?.[key], below);
        if (result !== undefined) {
          kept[key] = result;
        }
      }
      return Object.keys(kept).length > 0 ? kept : undefined;
    }
    return (node.visibility ?? below) === 'frontend' ? value : undefined;
  };
  return (visit(data, schema, undefined) as JsonObject | undefined) ?? {};
}

const typeOf = (value: JsonValue): string => {
  if (Array.isArray(value)) return 'array';
  if (value === null) return 'null';
  return typeof value;
};

/**
 * Compares a config with a schema, as `backstage-cli config:check` does. The answer is a
 * list of messages, an empty one for a valid config. A key that the schema does not know is
 * no mistake: it can be the key of another package.
 */
export function checkConfig(data: JsonObject, schema: SchemaNode): string[] {
  const errors: string[] = [];
  const visit = (value: JsonValue, node: SchemaNode, path: string) => {
    if (typeOf(value) !== node.type) {
      errors.push(`Config must be ${node.type} { type=${node.type} } at ${path}`);
      return;
    }
    if (Array.isArray(value)) {
      value.forEach(
        (element, index) => node.items && visit(element, node.items, `${path}/${index}`),
      );
    } else if (isObject(value)) {
      for (const key of node.required ?? []) {
        if (value[key] === undefined) {
          errors.push(
            `Config must have required property '${key}' { missingProperty=${key} } at ${path}`,
          );
        }
      }
      for (const [key, inner] of Object.entries(value)) {
        const child = node.properties?.[key];
        if (child && inner !== undefined) {
          visit(inner, child, `${path}/${key}`);
        }
      }
    }
  };
  visit(data, schema, '');
  return errors;
}
