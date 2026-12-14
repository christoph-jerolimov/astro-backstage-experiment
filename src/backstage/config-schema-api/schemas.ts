import type { ConfigSchemaResult } from '@backstage/plugin-config-schema';

/** A JSON schema, as the config schema API has it. */
export type Schema = NonNullable<ConfigSchemaResult['schema']>;

export type Visibility = 'frontend' | 'backend' | 'secret';

/** A schema with the keyword that Backstage adds to JSON schema. */
type ConfigSchema = Omit<Schema, 'properties' | 'items'> & {
  visibility?: Visibility;
  properties?: { [name: string]: ConfigSchema };
  items?: ConfigSchema;
};

/**
 * The schema of a small app, as `backstage-cli config:schema --merge --format=json` prints
 * it: one JSON schema for the whole config. A key without a `visibility` is only for the
 * backend.
 */
export const appSchema: ConfigSchema = {
  type: 'object',
  required: ['app', 'backend'],
  properties: {
    app: {
      type: 'object',
      required: ['baseUrl'],
      properties: {
        title: {
          type: 'string',
          description: 'The title of the app.',
          visibility: 'frontend',
        },
        baseUrl: {
          type: 'string',
          description: 'The public address of the app.',
          visibility: 'frontend',
        },
      },
    },
    backend: {
      type: 'object',
      required: ['baseUrl'],
      properties: {
        baseUrl: {
          type: 'string',
          description: 'The public address of the backend.',
          visibility: 'frontend',
        },
        database: {
          type: 'object',
          description: 'The database of the backend.',
          properties: {
            client: { type: 'string', enum: ['better-sqlite3', 'pg'] },
            password: {
              type: 'string',
              description: 'The password of the database user.',
              visibility: 'secret',
            },
          },
        },
      },
    },
  },
};

/** The same schema, with the keys that an installed shop plugin adds. */
export const appAndShopSchema: ConfigSchema = {
  ...appSchema,
  properties: {
    ...appSchema.properties,
    shop: {
      type: 'object',
      description: 'The config of the shop plugin.',
      required: ['name'],
      properties: {
        name: {
          type: 'string',
          description: 'The name of the shop.',
          visibility: 'frontend',
        },
        tables: { type: 'number', minimum: 0, visibility: 'frontend' },
        products: {
          type: 'array',
          description: 'What the shop sells.',
          items: {
            type: 'object',
            required: ['name', 'price'],
            properties: {
              name: { type: 'string', visibility: 'frontend' },
              price: { type: 'number', visibility: 'frontend' },
            },
          },
        },
        apiToken: {
          type: 'string',
          description: 'The token for the API of the supplier.',
          visibility: 'secret',
        },
      },
    },
  },
};

/** The schemas that the app of the post can load, by their name. */
export const schemas: { [name: string]: Schema | undefined } = {
  'The app': appSchema,
  'The app and the shop plugin': appAndShopSchema,
  'No schema': undefined,
};
