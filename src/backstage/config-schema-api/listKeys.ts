import type { Schema, Visibility } from './schemas';

/** One key of the config that holds a value, with what the schema says about it. */
export interface SchemaKey {
  /** The key as the config API takes it, with `[]` for the items of a list. */
  key: string;
  type: string;
  visibility: Visibility;
  required: boolean;
  description?: string;
}

/**
 * Lists the keys of a schema that hold a value. Objects and lists are not in the result,
 * their properties and items are.
 */
export function listKeys(schema: Schema, key = '', required = false): SchemaKey[] {
  if (schema.type === 'object' || schema.properties) {
    const requiredNames = Array.isArray(schema.required) ? schema.required : [];
    return Object.entries(schema.properties ?? {}).flatMap(([name, property]) =>
      listKeys(property, key ? `${key}.${name}` : name, requiredNames.includes(name)),
    );
  }
  if (schema.type === 'array' && schema.items && !Array.isArray(schema.items)) {
    return listKeys(schema.items, `${key}[]`, required);
  }
  return [
    {
      key,
      type: String(schema.type ?? 'any'),
      // The keyword is not part of JSON schema. A key without it is for the backend only.
      visibility: (schema as { visibility?: Visibility }).visibility ?? 'backend',
      required,
      description: schema.description,
    },
  ];
}
