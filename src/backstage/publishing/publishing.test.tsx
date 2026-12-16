import { renderTestApp } from '@backstage/frontend-test-utils';
import { cleanup, screen } from '@testing-library/react';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { aboutPlugin } from './aboutPlugin';
import { dependencies } from './appDependencies';
import costsPlugin from './costs';
import onCallPlugin from './onCall';
import releasesPackageJson from './packages/releases/package.json';
import releasesPlugin from './releases';

afterEach(cleanup);

type PackageJson = Record<string, any>;

/** The `package.json` files of the frontend plugins of Backstage that this blog installs. */
const publishedPlugins: PackageJson[] = readdirSync(join(process.cwd(), 'node_modules/@backstage'))
  .map(
    (folder) =>
      JSON.parse(
        readFileSync(
          join(process.cwd(), 'node_modules/@backstage', folder, 'package.json'),
          'utf8',
        ),
      ) as PackageJson,
  )
  // A plugin for the old frontend system only, like the config schema plugin, has no features.
  .filter(
    (packageJson) =>
      packageJson.backstage?.role === 'frontend-plugin' && packageJson.backstage.features,
  );

describe('the published frontend plugins of Backstage', () => {
  it('are many enough for the claims of the post', () => {
    expect(publishedPlugins.length).toBeGreaterThanOrEqual(15);
  });

  it.each(publishedPlugins.map((packageJson) => [packageJson.name as string, packageJson]))(
    '%s has the fields of the post',
    (name, packageJson) => {
      const { backstage } = packageJson;

      // The name follows the ID of the plugin.
      expect(name).toBe(`@backstage/plugin-${backstage.pluginId}`);
      expect(backstage.pluginPackages).toContain(name);

      // `prepack` wrote down where the plugin for the new frontend system is.
      const features = Object.entries(backstage.features as Record<string, string>);
      expect(features).toHaveLength(1);
      expect(features[0][1]).toBe('@backstage/FrontendPlugin');
      expect(['.', './alpha']).toContain(features[0][0]);

      // The entry points are files of `dist`, not of `src`.
      expect(packageJson.main).toBe('./dist/index.esm.js');
      expect(packageJson.types).toBe('./dist/index.d.ts');
      if (packageJson.exports) {
        expect(packageJson.exports['.'].import).toBe('./dist/index.esm.js');
        expect(packageJson.exports['.'].types).toBe('./dist/index.d.ts');
        expect(packageJson.exports['./package.json']).toBe('./package.json');
      }

      // Only the build is in the package, and the file with the schema of the config
      // where the plugin has one. A schema can also be a value of the package.json.
      expect(packageJson.files).toEqual(
        typeof packageJson.configSchema === 'string'
          ? ['dist', packageJson.configSchema]
          : ['dist'],
      );
      expect(packageJson.publishConfig).toEqual({ access: 'public' });
      expect(packageJson.sideEffects).toBe(false);
      expect(packageJson.scripts.prepack).toBe('backstage-cli package prepack');
      expect(packageJson.scripts.postpack).toBe('backstage-cli package postpack');

      // React comes from the app. The packages of Backstage are plain dependencies.
      expect(Object.keys(packageJson.peerDependencies)).toContain('react');
      expect(packageJson.dependencies['@backstage/frontend-plugin-api']).toMatch(/^\^\d/);
      expect(packageJson.peerDependencies['@backstage/frontend-plugin-api']).toBeUndefined();
    },
  );

  it('have the plugin at the main entry point, or at /alpha next to an older plugin', () => {
    const entryPoints = Object.fromEntries(
      publishedPlugins.map((packageJson) => [
        packageJson.name,
        Object.keys(packageJson.backstage.features)[0],
      ]),
    );

    expect(entryPoints['@backstage/plugin-app']).toBe('.');
    expect(entryPoints['@backstage/plugin-app-visualizer']).toBe('.');
    expect(entryPoints['@backstage/plugin-catalog']).toBe('./alpha');
  });
});

describe('the package of the post', () => {
  it('is what the template of the CLI writes, with the fields for a publish', () => {
    const { backstage, exports, main, types, files, publishConfig, scripts } = releasesPackageJson;

    expect(releasesPackageJson.name).toBe(`@acme/backstage-plugin-${backstage.pluginId}`);
    expect(backstage.role).toBe('frontend-plugin');
    expect(backstage.pluginPackages).toEqual([releasesPackageJson.name]);
    // In the repository, the entry points are source files. `prepack` changes that.
    expect(main).toBe('src/index.ts');
    expect(types).toBe('src/index.ts');
    expect(exports).toEqual({ '.': './src/index.ts', './package.json': './package.json' });
    expect(files).toEqual(['dist']);
    expect(publishConfig).toEqual({ access: 'public' });
    expect(scripts.prepack).toBe('backstage-cli package prepack');
    expect(scripts.postpack).toBe('backstage-cli package postpack');
    expect(Object.keys(releasesPackageJson.peerDependencies)).toEqual(['react']);
  });
});

describe('the dependencies of the app', () => {
  it('have a plugin as their default export, but for one package', () => {
    const withPlugin = dependencies
      .filter(
        (dependency) =>
          (dependency.default as { $$type?: string } | undefined)?.$$type ===
          '@backstage/FrontendPlugin',
      )
      .map((dependency) => dependency.name);

    expect(withPlugin).toEqual([
      '@acme/backstage-plugin-releases',
      '@internal/backstage-plugin-on-call',
      '@acme/backstage-plugin-costs',
    ]);
    expect(dependencies.map((dependency) => dependency.name)).toContain(
      '@acme/backstage-plugin-notes',
    );
  });
});

describe('the info of a plugin', () => {
  /** The rows of the table of plugins, as texts of their cells. */
  async function rows(config: object = {}) {
    renderTestApp({
      features: [aboutPlugin, releasesPlugin, onCallPlugin, costsPlugin],
      config,
      initialRouteEntries: ['/plugins'],
    });
    const table = await screen.findByRole('table', { name: 'Plugins' });
    return Object.fromEntries(
      [...table.querySelectorAll('tbody tr')].map((row) => {
        const [pluginId, ...cells] = [...row.children].map((cell) => cell.textContent);
        return [pluginId, cells];
      }),
    );
  }

  it('has the name, the version, the description and the links of the package.json', async () => {
    const plugins = await rows();

    expect(plugins.releases).toEqual([
      '@acme/backstage-plugin-releases',
      '1.4.0',
      'The releases of a service, and who made them',
      '',
      'Homepage, Repository',
    ]);
  });

  it('has the owner and the links of the manifest', async () => {
    const plugins = await rows();

    expect(plugins['on-call']).toEqual([
      '@internal/backstage-plugin-on-call',
      '0.3.2',
      'Who is on call for a team',
      'group:default/team-checkout',
      'Runbook',
    ]);
  });

  it('is empty for a plugin without loaders', async () => {
    const plugins = await rows();

    expect(plugins.costs).toEqual(['Not known', '', '', '', '']);
  });

  it('takes the description and the owner from the config of the app', async () => {
    const plugins = await rows({
      app: {
        pluginOverrides: [
          {
            match: { pluginId: 'costs' },
            info: { description: 'Costs, by the finance team', ownerEntityRefs: ['team-finance'] },
          },
          {
            match: { packageName: '/^@acme//' },
            info: { ownerEntityRefs: ['user:default/ada'] },
          },
        ],
      },
    });

    expect(plugins.costs).toEqual([
      'Not known',
      '',
      'Costs, by the finance team',
      'group:default/team-finance',
      '',
    ]);
    // A match by the name of the package needs a plugin that tells its package.
    expect(plugins.releases[3]).toBe('user:default/ada');
    expect(plugins['on-call'][3]).toBe('group:default/team-checkout');
  });
});
