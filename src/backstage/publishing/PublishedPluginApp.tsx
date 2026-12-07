import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import type { JsonObject } from '@backstage/types';
import { useState } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { aboutPlugin } from './aboutPlugin';
import { dependencies, installDiscoveredPackages } from './appDependencies';

const title = 'Package portal';

/** The only plugin that the app installs in its code. */
const features: FrontendFeature[] = [aboutPlugin];

const choices: { label: string; description: string; appConfig: JsonObject }[] = [
  {
    label: 'packages: all',
    description: 'The app installs every frontend plugin that is one of its dependencies.',
    appConfig: { packages: 'all' },
  },
  {
    label: 'No app.packages',
    description: 'Without the key, the app has the plugins of its code and no others.',
    appConfig: {},
  },
  {
    label: 'include',
    description: 'The app installs the packages of the list, and no others.',
    appConfig: { packages: { include: ['@acme/backstage-plugin-releases'] } },
  },
  {
    label: 'exclude',
    description: 'The app installs every plugin but the ones of the list.',
    appConfig: { packages: { exclude: ['@internal/backstage-plugin-on-call'] } },
  },
  {
    label: 'pluginOverrides',
    description: 'The app gives an owner to a plugin that says nothing about itself.',
    appConfig: {
      packages: 'all',
      pluginOverrides: [
        {
          match: { pluginId: 'costs' },
          info: { description: 'Costs, by the finance team', ownerEntityRefs: ['team-finance'] },
        },
      ],
    },
  },
];

/** The part of the `package.json` of the app that the Backstage CLI reads for the discovery. */
const packageJsonOfTheApp = JSON.stringify(
  {
    name: 'app',
    backstage: { role: 'frontend' },
    dependencies: Object.fromEntries(
      dependencies.map(({ name }) => [name, name.startsWith('@internal/') ? 'workspace:^' : '*']),
    ),
  },
  null,
  2,
);

/**
 * An app that gets its plugins from its dependencies. The choices are configs of the app:
 * `app.packages` decides which packages the app installs, and the page of the app lists
 * what it knows about the package of every plugin.
 */
export default function PublishedPluginApp() {
  const [selected, setSelected] = useState(0);
  const { appConfig } = choices[selected];

  // `createApp` reads the list when it starts. It has to be there before the first app.
  installDiscoveredPackages();

  return (
    <div>
      <div className="border-b border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <p id="package-json-of-the-app" className="font-medium">
          The package.json of the app
        </p>
        <pre
          aria-labelledby="package-json-of-the-app"
          className="mt-3 overflow-x-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          {packageJsonOfTheApp}
        </pre>
      </div>
      <ConfigChoices
        label="Config of the app"
        choices={choices}
        selected={selected}
        onSelect={setSelected}
        config={{ app: { title, ...appConfig } }}
      />
      <EmbeddedBackstageApp
        key={selected}
        title={title}
        features={features}
        appConfig={appConfig}
        initialPath="/plugins"
      />
    </div>
  );
}
