import { ConfigReader } from '@backstage/config';
import { describe, expect, it } from 'vitest';
import { catalogFiles } from '../portal/portalCatalog';
import { catalogFromConfig } from './catalogFromConfig';
import baseConfig from './example/app-config.yaml?raw';
import productionConfig from './example/app-config.production.yaml?raw';
import environment from './example/environment.txt?raw';
import { loadConfig, merge, parseEnv, substitute } from './loadConfig';
import { backendConfig, frontendConfig, visibilityOf } from './visibility';

const base = { name: 'app-config.yaml', text: baseConfig };
const production = { name: 'app-config.production.yaml', text: productionConfig };
const env = parseEnv(environment);

describe('substitute', () => {
  it('fills in variables of the environment', () => {
    expect(substitute('https://${HOST}:${PORT}/', { HOST: 'example.com', PORT: '80' })).toEqual({
      value: 'https://example.com:80/',
      unset: [],
    });
    expect(substitute('no variables', {})).toEqual({ value: 'no variables', unset: [] });
  });

  it('has no value at all when one variable is not set', () => {
    expect(substitute('https://${HOST}:${PORT}/', { HOST: 'example.com' })).toEqual({
      value: undefined,
      unset: ['PORT'],
    });
    // A variable without text counts as not set.
    expect(substitute('${EMPTY}', { EMPTY: ' ' }).value).toBeUndefined();
  });

  it('takes the fallback for a variable that is not set', () => {
    expect(substitute('${PORT:-7007}', {}).value).toBe('7007');
    expect(substitute('${PORT:-7007}', { PORT: '80' }).value).toBe('80');
    expect(substitute('${PORT:-}', {})).toEqual({ value: undefined, unset: ['PORT'] });
  });

  it('keeps an escaped expression', () => {
    expect(substitute('$${HOST}', { HOST: 'example.com' }).value).toBe('${HOST}');
  });
});

describe('parseEnv', () => {
  it('reads names and values, and skips everything else', () => {
    expect(parseEnv('A=1\n# a comment\n\n B = two words \nnot a line\nURL=a=b')).toEqual({
      A: '1',
      B: 'two words',
      URL: 'a=b',
    });
  });
});

describe('merge', () => {
  const first = { app: { title: 'One', baseUrl: 'http://localhost' }, list: [1, 2], kept: true };
  const second = { app: { title: 'Two' }, list: [3], database: { client: 'pg' } };

  it('merges objects, and replaces lists and values', () => {
    expect(merge(first, second)).toEqual({
      app: { title: 'Two', baseUrl: 'http://localhost' },
      list: [3],
      kept: true,
      database: { client: 'pg' },
    });
  });

  it('gives the config that Backstage reads from the same files', () => {
    // The reader of Backstage gets the configs in the order of the files, the last one wins.
    const reader = ConfigReader.fromConfigs([
      { data: first, context: 'first' },
      { data: second, context: 'second' },
    ]);
    const merged = new ConfigReader(merge(first, second));

    expect(merged.getString('app.title')).toBe(reader.getString('app.title'));
    expect(merged.getString('app.baseUrl')).toBe(reader.getString('app.baseUrl'));
    expect(merged.get('list')).toEqual(reader.get('list'));
    expect(merged.get('database')).toEqual(reader.get('database'));
  });
});

describe('loadConfig', () => {
  it('reads one file and fills in the variables', () => {
    const { data, missing } = loadConfig([base], env);

    expect(missing).toEqual([]);
    expect(data.app).toMatchObject({ title: 'Developer Portal', baseUrl: 'http://localhost:3000' });
    expect(data.integrations).toEqual({
      github: [{ host: 'github.com', token: 'ghp_an-example-token' }],
    });
    expect(data.backend).toMatchObject({ database: { connection: ':memory:' } });
  });

  it('lets a later file win, key by key', () => {
    const { data, missing } = loadConfig([base, production], {
      ...env,
      POSTGRES_PASSWORD: 'secret',
    });

    expect(missing).toEqual([]);
    expect(data.app).toMatchObject({
      title: 'Portal of Example Corp',
      baseUrl: 'https://portal.example.com',
      // The second file has no extensions, the ones of the first file stay.
      extensions: [{ 'catalog-filter:catalog/tag': false }],
    });
    expect(data.organization).toEqual({ name: 'Example Corp' });
    expect(data.backend).toMatchObject({
      database: {
        client: 'pg',
        connection: { host: 'db.internal', user: 'backstage', password: 'secret' },
      },
    });
  });

  it('leaves out a key whose variable is not set, and says which', () => {
    const { data, missing } = loadConfig([base, production], {});

    expect(missing).toEqual([
      {
        file: 'app-config.yaml',
        path: 'integrations.github[0].token',
        variables: ['GITHUB_TOKEN'],
      },
      {
        file: 'app-config.production.yaml',
        path: 'backend.database.connection.host',
        variables: ['POSTGRES_HOST'],
      },
      {
        file: 'app-config.production.yaml',
        path: 'backend.database.connection.password',
        variables: ['POSTGRES_PASSWORD'],
      },
    ]);
    expect(data.integrations).toEqual({ github: [{ host: 'github.com' }] });
    expect(data.backend).toMatchObject({ database: { connection: { user: 'backstage' } } });
  });

  it('leaves an element without a value out of its list', () => {
    const { data } = loadConfig([{ name: 'a.yaml', text: 'hosts: ["${A}", "${B}"]' }], { B: 'b' });

    expect(data).toEqual({ hosts: ['b'] });
  });

  it('takes a file with only comments as an empty config', () => {
    expect(loadConfig([base, { name: 'empty.yaml', text: '# nothing\n' }], env).data).toEqual(
      loadConfig([base], env).data,
    );
  });

  it('refuses a file that is not YAML, or not an object', () => {
    expect(() => loadConfig([{ name: 'bad.yaml', text: 'app:\n  title: "open' }], {})).toThrow(
      /^bad.yaml is not YAML: /,
    );
    expect(() => loadConfig([{ name: 'list.yaml', text: '- one\n- two' }], {})).toThrow(
      'list.yaml must have keys at its top, like "app:"',
    );
  });
});

describe('the visibility of the config', () => {
  const { data } = loadConfig([base, production], { ...env, POSTGRES_PASSWORD: 'secret' });

  it('knows the rules of the schemas', () => {
    expect(visibilityOf(['app', 'title'])).toBe('frontend');
    expect(visibilityOf(['app', 'extensions', '0', 'page:home', 'config', 'title'])).toBe(
      'frontend',
    );
    expect(visibilityOf(['integrations', 'github', '0', 'host'])).toBe('frontend');
    expect(visibilityOf(['integrations', 'github', '0', 'token'])).toBe('secret');
    expect(visibilityOf(['backend', 'database', 'connection', 'password'])).toBe('secret');
    expect(visibilityOf(['backend', 'database', 'client'])).toBe('backend');
    expect(visibilityOf(['catalog', 'locations', '0', 'target'])).toBe('backend');
  });

  it('gives the browser only what a schema allows', () => {
    expect(frontendConfig(data)).toEqual({
      app: {
        title: 'Portal of Example Corp',
        baseUrl: 'https://portal.example.com',
        extensions: [{ 'catalog-filter:catalog/tag': false }],
      },
      organization: { name: 'Example Corp' },
      backend: { baseUrl: 'https://portal.example.com' },
      integrations: { github: [{ host: 'github.com' }] },
    });
  });

  it('keeps the rest in the backend, and never shows a secret', () => {
    const backend = backendConfig(data);

    expect(backend.backend).toEqual({
      database: {
        client: 'pg',
        connection: { host: '<secret>', user: '<secret>', password: '<secret>' },
      },
    });
    expect(backend.integrations).toEqual({ github: [{ token: '<secret>' }] });
    expect(backend.app).toBeUndefined();
    expect(JSON.stringify(backend)).not.toContain('ghp_');
  });
});

describe('catalogFromConfig', () => {
  const repository = {
    'catalog/shop-api.yaml': catalogFiles.shopApi,
    'catalog/org.yaml': catalogFiles.org,
  };
  const names = (config: Parameters<typeof catalogFromConfig>[0]) =>
    catalogFromConfig(config, repository)
      .entities.map((entity) => `${entity.kind}:${entity.metadata.name}`)
      .sort();
  const file = (target: string, rules?: { allow: string[] }[]) => ({
    type: 'file',
    target,
    ...(rules && { rules }),
  });

  it('reads the files of the locations, with relations between the entities', () => {
    const { entities, report } = catalogFromConfig(
      {
        catalog: {
          locations: [
            file('./catalog/shop-api.yaml'),
            file('./catalog/org.yaml', [{ allow: ['User', 'Group'] }]),
          ],
        },
      },
      repository,
    );

    expect(report).toEqual([
      './catalog/shop-api.yaml: 2 entities.',
      './catalog/org.yaml: 5 entities.',
    ]);
    const api = entities.find((entity) => entity.metadata.name === 'shop-api');
    expect(api?.relations).toContainEqual({
      type: 'ownedBy',
      targetRef: 'group:default/team-backend',
    });
  });

  it('takes only the kinds that a rule allows', () => {
    const { entities, report } = catalogFromConfig(
      { catalog: { locations: [file('./catalog/org.yaml')] } },
      repository,
    );

    expect(entities).toEqual([]);
    expect(report).toEqual([
      './catalog/org.yaml: 0 entities. No rule allows the kind Group, User from this location.',
    ]);
  });

  it('has general rules, and rules of a location in addition', () => {
    // Without `catalog.rules`, components and APIs are allowed.
    expect(names({ catalog: { locations: [file('./catalog/shop-api.yaml')] } })).toEqual([
      'API:orders-api',
      'Component:shop-api',
    ]);
    expect(
      names({
        catalog: {
          rules: [{ allow: ['Component'] }],
          locations: [file('./catalog/shop-api.yaml')],
        },
      }),
    ).toEqual(['Component:shop-api']);
    expect(
      names({
        catalog: {
          rules: [{ allow: ['Component'] }],
          locations: [file('./catalog/shop-api.yaml', [{ allow: ['API'] }])],
        },
      }),
    ).toEqual(['API:orders-api', 'Component:shop-api']);
  });

  it('says what it could not read', () => {
    const { report } = catalogFromConfig(
      {
        catalog: {
          locations: [
            file('./catalog/missing.yaml'),
            { type: 'url', target: 'https://github.com/example/shop/blob/main/catalog-info.yaml' },
          ],
        },
      },
      repository,
    );

    expect(report).toEqual([
      './catalog/missing.yaml: the file does not exist.',
      'https://github.com/example/shop/blob/main/catalog-info.yaml: this catalog reads only locations of the type file.',
    ]);
  });

  it('has an empty catalog without locations', () => {
    expect(catalogFromConfig({}, repository)).toEqual({ entities: [], report: [] });
  });
});
