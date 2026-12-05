import { useState } from 'react';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { billingPlugin } from '../sub-pages/billingPlugin';
import { settingsPlugin } from '../sub-pages/settingsPlugin';
import { labsPlugin } from './labsPlugin';
import { presets } from './presets';
import { toYaml } from './toYaml';

const features = [settingsPlugin, billingPlugin, labsPlugin];

/**
 * The same plugins with different entries in `app.extensions`. Every choice creates the app
 * again, as a change of the `app-config.yaml` and a reload would.
 */
export default function ExtensionsConfigApp() {
  const [selected, setSelected] = useState(0);
  const preset = presets[selected];

  return (
    <div>
      <div className="border-b border-slate-200 bg-white p-4 text-sm dark:border-slate-800 dark:bg-slate-950">
        <div role="group" aria-label="Entries of app.extensions" className="flex flex-wrap gap-2">
          {presets.map(({ label }, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              className={
                index === selected
                  ? 'rounded-full bg-indigo-600 px-3 py-1 font-medium text-white dark:bg-indigo-500'
                  : 'rounded-full bg-slate-100 px-3 py-1 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-slate-600 dark:text-slate-300">{preset.description}</p>
        <pre
          aria-label="app-config.yaml"
          className="mt-3 overflow-x-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          {toYaml(preset.extensions)}
        </pre>
      </div>
      <EmbeddedBackstageApp
        key={preset.label}
        title="Extensions config app"
        features={features}
        extensions={preset.extensions}
      />
    </div>
  );
}
