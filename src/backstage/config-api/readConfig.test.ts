import { ConfigReader } from '@backstage/config';
import { describe, expect, it } from 'vitest';
import { readConfig } from './readConfig';

const configApi = new ConfigReader(
  { shop: { name: 'Corner shop', tables: 12, open: true, days: ['Mon', 'Tue'] } },
  'app-config.yaml',
);

describe('readConfig', () => {
  it('returns the values as JSON', () => {
    expect(readConfig(configApi, 'getString', 'shop.name')).toEqual({ value: '"Corner shop"' });
    expect(readConfig(configApi, 'getNumber', 'shop.tables')).toEqual({ value: '12' });
    expect(readConfig(configApi, 'getBoolean', 'shop.open')).toEqual({ value: 'true' });
    expect(readConfig(configApi, 'getStringArray', 'shop.days')).toEqual({
      value: '["Mon","Tue"]',
    });
    expect(readConfig(configApi, 'has', 'shop.owner')).toEqual({ value: 'false' });
    expect(readConfig(configApi, 'keys', 'shop')).toEqual({
      value: '["name","tables","open","days"]',
    });
  });

  it('tells a missing optional value from a missing required one', () => {
    expect(readConfig(configApi, 'getOptionalString', 'shop.owner')).toEqual({
      value: 'undefined',
    });
    expect(readConfig(configApi, 'getString', 'shop.owner').error).toContain(
      "Missing required config value at 'shop.owner'",
    );
  });

  it('reports a value of another type, also for the optional methods', () => {
    expect(readConfig(configApi, 'getOptionalNumber', 'shop.name').error).toContain(
      "Unable to convert config value for key 'shop.name' in 'app-config.yaml' to a number",
    );
    expect(readConfig(configApi, 'getString', 'shop.tables').error).toContain(
      "Invalid type in config for key 'shop.tables' in 'app-config.yaml', got number, wanted string",
    );
  });
});
