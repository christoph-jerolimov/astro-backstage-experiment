import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import type { JsonValue } from '@backstage/types';
import { useId, useMemo, useState } from 'react';
import { stringify } from 'yaml';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inputReporterModule, type AttachedByInput } from './inputReporterModule';
import { costsPlugin, onCallPlugin, qualityPlugin } from './otherPlugins';
import { servicesPlugin } from './servicesPlugin';

const plugins = [
  { id: 'on-call', label: 'On-call plugin', description: 'a column', feature: onCallPlugin },
  {
    id: 'costs',
    label: 'Costs plugin',
    description: 'a column and a summary',
    feature: costsPlugin,
  },
  {
    id: 'quality',
    label: 'Quality plugin',
    description: 'a column and a summary',
    feature: qualityPlugin,
  },
] as const;

type PluginId = (typeof plugins)[number]['id'];

/** The entry of the `app-config.yaml` that turns one of the two summaries off. */
const withoutQualitySummary: JsonValue[] = [{ 'service-summary:quality': false }];
const noExtensions: JsonValue[] = [];

/** The inputs of the page, and what the page does with an input that has no extension. */
const inputs = [
  { name: 'columns', empty: 'Nothing is attached. The table has the columns of the plugin.' },
  { name: 'summary', empty: 'Nothing is attached. The page shows its own summary.' },
];

/**
 * An app with a plugin that other plugins can extend. The checkboxes install three such
 * plugins. The panel below the app is the view of the app: what is attached to the two
 * inputs of the page.
 */
export default function ExtensiblePluginApp() {
  const id = useId();
  const [installed, setInstalled] = useState<readonly PluginId[]>(['on-call']);
  const [summaryOff, setSummaryOff] = useState(false);
  const run = `${installed.join(' ')}|${summaryOff}`;
  const [reported, setReported] = useState<{ run: string; attached: AttachedByInput }>();

  const features = useMemo<FrontendFeature[]>(
    () => [
      servicesPlugin,
      ...plugins.flatMap((plugin) => (installed.includes(plugin.id) ? [plugin.feature] : [])),
      inputReporterModule('page:services', (attached) => setReported({ run, attached })),
    ],
    [installed, run],
  );
  // A report of an earlier run says nothing about this one.
  const attached = reported?.run === run ? reported.attached : undefined;

  return (
    <div>
      <div className="border-b border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <p id={`${id}-plugins`} className="font-medium">
          What the app installs next to the services plugin
        </p>
        <ul aria-labelledby={`${id}-plugins`} className="mt-3 space-y-2">
          {plugins.map((plugin) => (
            <li key={plugin.id}>
              <label className="flex items-baseline gap-2">
                <input
                  type="checkbox"
                  checked={installed.includes(plugin.id)}
                  onChange={(event) =>
                    setInstalled(
                      event.target.checked
                        ? plugins
                            .map((other) => other.id)
                            .filter((other) => other === plugin.id || installed.includes(other))
                        : installed.filter((other) => other !== plugin.id),
                    )
                  }
                />
                <span>
                  <span className="font-medium">{plugin.label}</span>
                  <span className="text-slate-600 dark:text-slate-300">: {plugin.description}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
        <label className="mt-4 flex items-baseline gap-2">
          <input
            type="checkbox"
            checked={summaryOff}
            onChange={(event) => setSummaryOff(event.target.checked)}
          />
          <span>
            <span className="font-medium">Config of the app</span>
            <span className="text-slate-600 dark:text-slate-300">
              : the summary of the quality plugin is off
            </span>
          </span>
        </label>
        {summaryOff && (
          <pre
            aria-label="app-config.yaml"
            className="mt-3 overflow-x-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            {stringify({ app: { extensions: withoutQualitySummary } })}
          </pre>
        )}
      </div>
      <EmbeddedBackstageApp
        key={run}
        title="Services portal"
        features={features}
        extensions={summaryOff ? withoutQualitySummary : noExtensions}
        initialPath="/services"
      />
      <div className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <p id={`${id}-inputs`} className="font-medium">
          What is attached to the inputs of <code className="font-mono text-xs">page:services</code>
        </p>
        {attached ? (
          <div className="mt-2 space-y-2">
            {inputs.map((input) => {
              const extensions = attached[input.name] ?? [];
              return (
                <div key={input.name}>
                  <p id={`${id}-${input.name}`} className="font-mono text-xs font-medium">
                    {input.name}
                  </p>
                  <ul aria-labelledby={`${id}-${input.name}`}>
                    {extensions.length === 0 && (
                      <li className="text-slate-600 dark:text-slate-300">{input.empty}</li>
                    )}
                    {extensions.map((extension) => (
                      <li key={extension.id}>
                        <code className="font-mono text-xs">{extension.id}</code>{' '}
                        <span className="text-slate-600 dark:text-slate-300">
                          (plugin {extension.pluginId}
                          {extension.enabled ? '' : ', turned off'})
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        ) : (
          <p role="status" aria-labelledby={`${id}-inputs`} className="mt-2">
            The app has not started.
          </p>
        )}
      </div>
    </div>
  );
}
