import {
  ApiBlueprint,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import { useId, useMemo, useState, useSyncExternalStore } from 'react';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { deployApiRef, FakeDeployBackend } from './deployApi';
import { deployPlugin } from './deployPlugin';
import { errorCollectorModule, type CollectedError } from './errorCollectorModule';

/** The errors that the collector of the app got, as a store for the panel below the app. */
class Collected {
  #errors: CollectedError[] = [];
  #listeners = new Set<() => void>();

  readonly subscribe = (listener: () => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  readonly get = () => this.#errors;

  readonly add = (error: CollectedError) => {
    this.#errors = [...this.#errors, error];
    this.#listeners.forEach((listener) => listener());
  };
}

/**
 * An app with a plugin that deploys services. A checkbox above the app takes its backend
 * down, and every button of the page then fails in its own way. The panel below the app is
 * a collector of errors, as an app has it for a service like Sentry.
 */
export default function PluginErrorsApp() {
  const [run, setRun] = useState(0);
  const id = useId();
  const { backend, collected } = useMemo(
    () => ({ backend: new FakeDeployBackend(), collected: new Collected() }),
    // A new run starts with a new backend and an empty collector.
    [run],
  );
  const down = useSyncExternalStore(backend.subscribe, backend.isDown);
  const errors = useSyncExternalStore(collected.subscribe, collected.get);

  const features = useMemo<FrontendFeature[]>(
    () => [
      deployPlugin,
      createFrontendModule({
        pluginId: 'deploy',
        extensions: [
          ApiBlueprint.make({
            params: (defineParams) =>
              defineParams({ api: deployApiRef, deps: {}, factory: () => backend }),
          }),
        ],
      }),
      errorCollectorModule(collected.add),
    ],
    [backend, collected],
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-950">
        <label className="flex items-center gap-2 text-slate-700 dark:text-slate-200">
          <input
            type="checkbox"
            checked={down}
            onChange={(event) => backend.setDown(event.target.checked)}
          />
          The backend of the plugin is down
        </label>
        <button
          type="button"
          className="rounded-md bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          onClick={() => setRun((earlier) => earlier + 1)}
        >
          Start again
        </button>
      </div>
      <EmbeddedBackstageApp
        key={run}
        title="Deploy portal"
        features={features}
        initialPath="/deploy"
      />
      <div className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <p id={`${id}-collector`} className="font-medium">
          What the error collector of the app got
        </p>
        {errors.length === 0 ? (
          <p role="status" aria-labelledby={`${id}-collector`} className="mt-2">
            No error so far.
          </p>
        ) : (
          <ol aria-labelledby={`${id}-collector`} className="mt-2 list-decimal space-y-1 pl-5">
            {errors.map((error, index) => (
              <li key={index}>
                <code className="font-mono text-xs">{error.message}</code>{' '}
                <span className="text-slate-600 dark:text-slate-300">
                  ({error.hidden ? 'hidden: the plugin showed it' : 'the app showed it'})
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
