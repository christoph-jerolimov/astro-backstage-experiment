import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { toYaml } from './toYaml';

describe('toYaml', () => {
  it('writes an empty list and an empty object', () => {
    expect(toYaml({ app: { extensions: [] } })).toBe('app:\n  extensions: []');
    expect(toYaml({ app: { routes: { bindings: {} } } })).toBe('app:\n  routes:\n    bindings: {}');
  });

  it('writes the short forms of an entry of app.extensions', () => {
    expect(
      toYaml({
        app: { extensions: ['page:labs', { 'sub-page:settings/notifications': false }] },
      }),
    ).toBe(
      [
        'app:',
        '  extensions:',
        '    - page:labs',
        '    - sub-page:settings/notifications: false',
      ].join('\n'),
    );
  });

  it('writes the config and the attachment point of an entry', () => {
    expect(
      toYaml({
        app: {
          extensions: [
            { 'page:settings': { config: { title: 'Preferences', path: '/' } } },
            { 'sub-page:billing': { attachTo: { id: 'page:labs', input: 'pages' } } },
          ],
        },
      }),
    ).toBe(
      [
        'app:',
        '  extensions:',
        '    - page:settings:',
        '        config:',
        '          title: Preferences',
        '          path: /',
        '    - sub-page:billing:',
        '        attachTo:',
        '          id: page:labs',
        '          input: pages',
      ].join('\n'),
    );
  });

  it('writes lists inside of a config', () => {
    expect(
      toYaml({
        app: {
          extensions: [{ 'app/routes': { config: { redirects: [{ from: '/a', to: '/b' }] } } }],
        },
      }),
    ).toBe(
      [
        'app:',
        '  extensions:',
        '    - app/routes:',
        '        config:',
        '          redirects:',
        '            - from: /a',
        '              to: /b',
      ].join('\n'),
    );
  });

  it('writes the bindings of routes', () => {
    expect(
      toYaml({
        app: { routes: { bindings: { 'orders.help': 'support.root', 'orders.docs': false } } },
      }),
    ).toBe(
      [
        'app:',
        '  routes:',
        '    bindings:',
        '      orders.help: support.root',
        '      orders.docs: false',
      ].join('\n'),
    );
  });

  it('puts quotes around a value that starts with a character of YAML', () => {
    const config = { app: { packages: { include: ['@acme/backstage-plugin-releases'] } } };
    const yaml = toYaml(config);

    expect(yaml).toBe(
      ['app:', '  packages:', '    include:', "      - '@acme/backstage-plugin-releases'"].join(
        '\n',
      ),
    );
    // Without the quotes, a parser of YAML refuses the line.
    expect(parse(yaml)).toEqual(config);
    expect(() => parse(yaml.replaceAll("'", ''))).toThrow();
  });
});
