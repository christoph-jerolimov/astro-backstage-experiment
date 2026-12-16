import { describe, expect, it } from 'vitest';
import { listKeys } from './listKeys';
import { appAndShopSchema, appSchema } from './schemas';

describe('listKeys', () => {
  it('lists the keys that hold a value, with their visibility', () => {
    expect(listKeys(appSchema)).toEqual([
      {
        key: 'app.title',
        type: 'string',
        visibility: 'frontend',
        required: false,
        description: 'The title of the app.',
      },
      {
        key: 'app.baseUrl',
        type: 'string',
        visibility: 'frontend',
        required: true,
        description: 'The public address of the app.',
      },
      {
        key: 'backend.baseUrl',
        type: 'string',
        visibility: 'frontend',
        required: true,
        description: 'The public address of the backend.',
      },
      {
        key: 'backend.database.client',
        type: 'string',
        visibility: 'backend',
        required: false,
        description: undefined,
      },
      {
        key: 'backend.database.password',
        type: 'string',
        visibility: 'secret',
        required: false,
        description: 'The password of the database user.',
      },
    ]);
  });

  it('follows the items of a list', () => {
    const keys = listKeys(appAndShopSchema).map(({ key, required }) => [key, required]);
    expect(keys.slice(5)).toEqual([
      ['shop.name', true],
      ['shop.tables', false],
      ['shop.products[].name', true],
      ['shop.products[].price', true],
      ['shop.apiToken', false],
    ]);
  });

  it('has one key for a schema without properties', () => {
    expect(listKeys({ type: 'number' }, 'port')).toEqual([
      { key: 'port', type: 'number', visibility: 'backend', required: false },
    ]);
    expect(listKeys({}, 'anything')[0].type).toBe('any');
  });
});
