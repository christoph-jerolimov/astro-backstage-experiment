import type { JsonValue } from '@backstage/types';
import { useMemo, useState, useSyncExternalStore } from 'react';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { appSource, pluginChoices, requestLog } from './loggedPortal';
import { groupRequests } from './requestLog';

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  // The home page has one widget, with links. It needs no backend.
  { 'home-page-widget:home/random-joke': false },
  { 'home-page-widget:home/starred-entities': false },
  { 'home-page-widget:home/most-visited': false },
  { 'home-page-widget:home/recently-visited': false },
  { 'home-page-widget:home/world-clock': false },
  {
    'home-page-widget:home/toolkit': {
      config: {
        tools: [
          { label: 'Chat', url: 'https://chat.example.com' },
          { label: 'Pipelines', url: 'https://ci.example.com' },
        ],
      },
    },
  },
  {
    'page:home': {
      config: {
        defaultConfig: [{ component: 'HomePageToolkit', column: 0, row: 0, width: 12, height: 3 }],
      },
    },
  },
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
  { 'sub-page:scaffolder/actions': false },
  { 'sub-page:scaffolder/editor': false },
  { 'sub-page:scaffolder/templating-extensions': false },
  { 'sub-page:scaffolder/templates': { config: { enableBackstageUi: true } } },
];

/** How many requests the list shows. The older ones are counted. */
const SHOWN = 8;

const panel =
  'bg-white p-4 text-sm text-slate-700 dark:bg-slate-950 dark:text-slate-200 border-slate-200 dark:border-slate-800';
const code =
  'overflow-x-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200';

function Requests() {
  const requests = useSyncExternalStore(requestLog.subscribe, requestLog.getEntries);
  const groups = groupRequests(requests);
  const hidden = Math.max(0, groups.length - SHOWN);

  return (
    <div className={`${panel} border-t`}>
      <div className="flex items-center justify-between gap-4">
        <p id="backend-requests" className="font-medium">
          Requests to the backend: {requests.length}
        </p>
        <button
          type="button"
          onClick={() => requestLog.clear()}
          disabled={requests.length === 0}
          className="rounded-full bg-slate-100 px-3 py-1 hover:bg-slate-200 disabled:opacity-50 dark:bg-slate-800 dark:hover:bg-slate-700"
        >
          Clear the list
        </button>
      </div>
      <div role="log" aria-labelledby="backend-requests" className={`${code} mt-3`}>
        {groups.length === 0 && (
          <p className="font-sans text-slate-500 dark:text-slate-400">
            No requests so far. The home page needs none. Open the catalog or the search.
          </p>
        )}
        {hidden > 0 && <p className="text-slate-500 dark:text-slate-400">… {hidden} older lines</p>}
        <ol>
          {groups.slice(-SHOWN).map((group, index) => (
            // The lines only change at the end of the list, the position is a stable key.
            <li key={hidden + index} className="whitespace-nowrap">
              <span className="inline-block w-10 font-semibold">{group.method}</span>
              /api/{group.plugin}
              {group.path}
              {group.count > 1 && (
                <span className="text-slate-500 dark:text-slate-400"> ×{group.count}</span>
              )}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

/**
 * An app whose plugins the reader chooses. Every change creates the app again, as a change
 * of the code and a reload would. The list below the app has the requests that the plugins
 * would send to the backend. Here, a client in the browser answers them.
 */
export default function HowItWorksApp() {
  const [selected, setSelected] = useState(() => pluginChoices.map((plugin) => plugin.id));
  const plugins = useMemo(
    () => pluginChoices.filter((plugin) => selected.includes(plugin.id)),
    [selected],
  );
  const features = useMemo(() => plugins.flatMap((plugin) => plugin.features), [plugins]);

  const toggle = (id: string, on: boolean) => {
    setSelected((current) =>
      pluginChoices
        .filter((plugin) =>
          on
            ? // A plugin brings the plugin that it needs.
              plugin.id === id ||
              current.includes(plugin.id) ||
              pluginChoices.some((other) => other.id === id && other.needs === plugin.id)
            : // Without a plugin, the plugins that need it go too.
              plugin.id !== id && plugin.needs !== id && current.includes(plugin.id),
        )
        .map((plugin) => plugin.id),
    );
    requestLog.clear();
  };

  return (
    <div>
      <div className={`${panel} border-b`}>
        <fieldset>
          <legend className="font-medium">Plugins of the app</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {pluginChoices.map((plugin) => (
              <label key={plugin.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={selected.includes(plugin.id)}
                  onChange={(event) => toggle(plugin.id, event.target.checked)}
                  className="size-4 accent-indigo-600"
                />
                {plugin.label}
              </label>
            ))}
          </div>
        </fieldset>
        <pre aria-label="packages/app/src/App.tsx" className={`${code} mt-3`}>
          {appSource(plugins)}
        </pre>
      </div>
      <EmbeddedBackstageApp
        key={selected.join(' ')}
        title="How it works app"
        features={features}
        extensions={extensions}
        initialPath={plugins[0]?.path}
      />
      <Requests />
    </div>
  );
}
