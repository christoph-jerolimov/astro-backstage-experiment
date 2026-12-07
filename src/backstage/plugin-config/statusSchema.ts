import type { SchemaNode } from './configSchema';

/**
 * The `config.d.ts` of the status plugin as a JSON schema. In a project the Backstage CLI
 * makes this out of the file, here it is written by hand. A unit test compares the two.
 */
export const statusSchema: SchemaNode = {
  type: 'object',
  properties: {
    status: {
      type: 'object',
      required: ['provider'],
      properties: {
        provider: {
          type: 'object',
          required: ['url'],
          properties: {
            url: { type: 'string', visibility: 'frontend' },
            apiToken: { type: 'string', visibility: 'secret' },
          },
        },
        refreshSeconds: { type: 'number', visibility: 'frontend' },
        services: {
          type: 'array',
          deepVisibility: 'frontend',
          items: {
            type: 'object',
            required: ['name'],
            properties: {
              name: { type: 'string' },
              title: { type: 'string' },
            },
          },
        },
      },
    },
  },
};
