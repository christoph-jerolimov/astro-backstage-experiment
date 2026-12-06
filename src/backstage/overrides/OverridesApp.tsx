import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import type { JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import { stringify } from 'yaml';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { statusPlugin } from './statusPlugin';
import { apiModule } from './withApi';
import { componentModule } from './withComponent';
import { statusPageConfig } from './withConfig';
import { extensionModule } from './withExtensionOverride';
import { healthPlugin } from './withPluginOverrides';
import { translationModule } from './withTranslation';

/** The ways to change the plugin, from the smallest change to the largest. */
const ways = [
  {
    id: 'config',
    label: 'Config',
    description: 'app.extensions sets the title and the path of the page.',
  },
  {
    id: 'translation',
    label: 'Translation',
    description: 'A module of the app replaces the headline.',
  },
  {
    id: 'component',
    label: 'Component',
    description: 'A module of the app replaces the component that shows a state.',
  },
  {
    id: 'api',
    label: 'API',
    description: 'A module of the plugin replaces the API, the page lists other services.',
  },
  {
    id: 'extension',
    label: 'Extension',
    description: 'A module of the plugin overrides the page, and adds a notice above it.',
  },
  {
    id: 'plugin',
    label: 'Plugin',
    description: 'withOverrides gives the plugin another title and another icon.',
  },
] as const;

type Way = (typeof ways)[number]['id'];

const modules: Partial<Record<Way, FrontendFeature>> = {
  translation: translationModule,
  component: componentModule,
  api: apiModule,
  extension: extensionModule,
};

const noExtensions: JsonValue[] = [];

/**
 * An app with a plugin that it did not write, and six ways to change it. They do not
 * exclude each other: every checkbox adds a feature or a config entry, and the app starts
 * again with all that are on.
 */
export default function OverridesApp() {
  const [on, setOn] = useState<readonly Way[]>([]);

  const features = useMemo<FrontendFeature[]>(
    () => [
      on.includes('plugin') ? healthPlugin : statusPlugin,
      ...ways.flatMap((way) => (on.includes(way.id) ? (modules[way.id] ?? []) : [])),
    ],
    [on],
  );
  const extensions = on.includes('config') ? statusPageConfig : noExtensions;

  return (
    <div>
      <div className="border-b border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <p id="override-ways" className="font-medium">
          What the app changes
        </p>
        <ul aria-labelledby="override-ways" className="mt-3 space-y-2">
          {ways.map((way) => (
            <li key={way.id}>
              <label className="flex items-baseline gap-2">
                <input
                  type="checkbox"
                  checked={on.includes(way.id)}
                  onChange={(event) =>
                    setOn(
                      event.target.checked
                        ? [...on, way.id]
                        : on.filter((other) => other !== way.id),
                    )
                  }
                />
                <span>
                  <span className="font-medium">{way.label}</span>
                  <span className="text-slate-600 dark:text-slate-300">: {way.description}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        {on.includes('config') && (
          <pre
            aria-label="app-config.yaml"
            className="mt-3 overflow-x-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            {stringify({ app: { extensions: statusPageConfig } })}
          </pre>
        )}
      </div>
      <EmbeddedBackstageApp
        key={on.join(' ')}
        title="App with a changed plugin"
        features={features}
        extensions={extensions}
        initialPath={on.includes('config') ? '/health' : '/status'}
      />
    </div>
  );
}
