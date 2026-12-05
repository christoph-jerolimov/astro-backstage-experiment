import { describe, expect, it } from 'vitest';
import { toYaml } from './toYaml';

describe('toYaml', () => {
  it('writes an empty list', () => {
    expect(toYaml([])).toBe('app:\n  extensions: []');
  });

  it('writes the short forms of an entry', () => {
    expect(toYaml(['page:labs', { 'sub-page:settings/notifications': false }])).toBe(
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
      toYaml([
        { 'page:settings': { config: { title: 'Preferences', path: '/' } } },
        { 'sub-page:billing': { attachTo: { id: 'page:labs', input: 'pages' } } },
      ]),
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
    expect(toYaml([{ 'app/routes': { config: { redirects: [{ from: '/a', to: '/b' }] } } }])).toBe(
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
});
