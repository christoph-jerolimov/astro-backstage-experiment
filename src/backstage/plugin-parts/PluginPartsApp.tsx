import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { useMemo, useState } from 'react';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { toYaml } from '../embedded/toYaml';
import { disabledExtensions, parts } from './parts';
import { releasesPlugin } from './releasesPlugin';

const features = [catalogPlugin, inMemoryCatalogModule, releasesPlugin];

/**
 * An app with the catalog and the releases plugin. The panel above the app lists the
 * extensions of the plugin, and turns them off with entries of `app.extensions`. Every change
 * creates the app again, as a change of the `app-config.yaml` and a reload would.
 */
export default function PluginPartsApp() {
  const [disabled, setDisabled] = useState<ReadonlySet<string>>(new Set());

  const entries = useMemo(() => disabledExtensions(disabled), [disabled]);
  const extensions = useMemo(() => [...smallCatalog, ...entries], [entries]);

  const toggle = (id: string, on: boolean) => {
    const next = new Set(disabled);
    if (on) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setDisabled(next);
  };

  return (
    <div>
      <div className="border-b border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <p id="plugin-parts" className="font-medium">
          The extensions of the releases plugin
        </p>
        <ul aria-labelledby="plugin-parts" className="mt-3 space-y-2">
          {parts.map((part) => (
            <li key={part.id}>
              <label className="flex flex-wrap items-baseline gap-x-2">
                <input
                  type="checkbox"
                  className="self-center"
                  checked={!disabled.has(part.id)}
                  disabled={!part.optional}
                  onChange={(event) => toggle(part.id, event.target.checked)}
                />
                <code className="font-mono text-xs">{part.id}</code>
                <span className="text-slate-600 dark:text-slate-300">{part.shows}</span>
              </label>
            </li>
          ))}
        </ul>
        <pre
          aria-label="app-config.yaml"
          className="mt-3 overflow-x-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          {entries.length === 0
            ? '# No entries: all extensions of the plugin are on.'
            : toYaml({ app: { extensions: entries } })}
        </pre>
      </div>
      <EmbeddedBackstageApp
        key={[...disabled].sort().join(' ')}
        title="Plugin parts app"
        features={features}
        extensions={extensions}
        initialPath={catalogPaths.shopApi}
      />
    </div>
  );
}
