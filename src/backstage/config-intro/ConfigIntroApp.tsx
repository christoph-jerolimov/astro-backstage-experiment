import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import orgPlugin from '@backstage/plugin-org/alpha';
import type { JsonObject, JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import { stringify } from 'yaml';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { catalogFiles } from '../portal/portalCatalog';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { catalogFromConfig } from './catalogFromConfig';
import baseConfig from './example/app-config.yaml?raw';
import productionConfig from './example/app-config.production.yaml?raw';
import environment from './example/environment.txt?raw';
import { loadConfig, parseEnv, type LoadedConfig } from './loadConfig';
import { backendConfig, frontendConfig } from './visibility';

const BASE = 'app-config.yaml';
const PRODUCTION = 'app-config.production.yaml';
const ENVIRONMENT = 'Environment';
const tabs = [BASE, PRODUCTION, ENVIRONMENT] as const;
type Tab = (typeof tabs)[number];

const start: Record<Tab, string> = {
  [BASE]: baseConfig,
  [PRODUCTION]: productionConfig,
  [ENVIRONMENT]: environment,
};

/** The files of the repository that a location of the catalog can name. */
const repository: Record<string, string> = {
  'catalog/shop.yaml': catalogFiles.shop,
  'catalog/shop-api.yaml': catalogFiles.shopApi,
  'catalog/shop-frontend.yaml': catalogFiles.shopFrontend,
  'catalog/invoice-worker.yaml': catalogFiles.invoiceWorker,
  'catalog/org.yaml': catalogFiles.org,
};

/** Entries of `app.extensions` that the app always has, before the ones of the config. */
const extensions: JsonValue[] = [
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
];

interface Started {
  number: number;
  /** The files that the backend read, in their order. */
  files: string[];
  config: LoadedConfig;
}

function startWith(texts: Record<Tab, string>, production: boolean, number: number): Started {
  const files = production ? [BASE, PRODUCTION] : [BASE];
  const config = loadConfig(
    files.map((name) => ({ name, text: texts[name as Tab] })),
    parseEnv(texts[ENVIRONMENT]),
  );
  return { number, files, config };
}

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const tab = (selected: boolean) =>
  `rounded-full px-3 py-1 font-mono text-xs ${
    selected
      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
  }`;

const panel =
  'bg-white p-4 text-sm text-slate-700 dark:bg-slate-950 dark:text-slate-200 border-slate-200 dark:border-slate-800';

/**
 * Config files to change, and a portal that starts with them. The panels show what the
 * backend made of the files: the config of the app in the browser, and what stays behind.
 */
export default function ConfigIntroApp() {
  const [texts, setTexts] = useState(start);
  const [open, setOpen] = useState<Tab>(BASE);
  const [production, setProduction] = useState(false);
  const [started, setStarted] = useState<Started>(() => startWith(start, false, 1));
  const [error, setError] = useState<string>();

  const restart = () => {
    try {
      const next = startWith(texts, production, started.number + 1);
      // The catalog reads its files at the start too, and stops for one that it can't read.
      catalogFromConfig(next.config.data, repository);
      setStarted(next);
      setError(undefined);
    } catch (problem) {
      setError((problem as Error).message);
    }
  };

  const { data, missing } = started.config;
  const catalog = useMemo(() => catalogFromConfig(data, repository), [data]);
  const features = useMemo<FrontendFeature[]>(
    () => [...catalogWith(new BrowserCatalogClient({ entities: catalog.entities })), orgPlugin],
    [catalog],
  );

  // What the app in the browser gets. The embedded app takes the title, the organization
  // and the extensions of it.
  const visible = useMemo(() => frontendConfig(data), [data]);
  const app = isObject(visible.app) ? visible.app : {};
  const title = typeof app.title === 'string' ? app.title : 'Backstage';
  const configured = app.extensions;
  const appExtensions = useMemo(
    () => [...extensions, ...(Array.isArray(configured) ? configured : [])],
    [configured],
  );
  const more = useMemo(
    () => (isObject(visible.organization) ? { organization: visible.organization } : {}),
    [visible],
  );

  return (
    <div>
      <div className={`${panel} border-b`}>
        <p id="config-files" className="font-medium">
          The config of the portal
        </p>
        <div role="tablist" aria-labelledby="config-files" className="mt-3 flex flex-wrap gap-2">
          {tabs.map((name) => (
            <button
              key={name}
              type="button"
              role="tab"
              aria-selected={name === open}
              className={tab(name === open)}
              onClick={() => setOpen(name)}
            >
              {name}
            </button>
          ))}
        </div>
        <textarea
          aria-label={`The text of ${open}`}
          className="mt-3 block h-64 w-full rounded-md border border-slate-300 bg-white p-3 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          spellCheck={false}
          value={texts[open]}
          onChange={(event) => setTexts({ ...texts, [open]: event.target.value })}
        />
        <label className="mt-3 flex items-center gap-2">
          <input
            type="checkbox"
            checked={production}
            onChange={(event) => setProduction(event.target.checked)}
          />
          Start with {PRODUCTION} too
        </label>
        <button
          type="button"
          className="mt-3 rounded-md bg-slate-900 px-3 py-1.5 font-medium text-white hover:bg-slate-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-300"
          onClick={restart}
        >
          Start the portal
        </button>
        {error && (
          <p role="alert" className="mt-3 text-red-700 dark:text-red-400">
            The portal did not start, this is still the one from before. {error}
          </p>
        )}
        <p id="config-start" role="status" className="mt-3">
          Start {started.number} read {started.files.join(', then ')}.
        </p>
        {missing.length > 0 && (
          <ul aria-label="Values without a variable" className="mt-2 list-disc pl-5">
            {missing.map((entry) => (
              <li key={`${entry.file} ${entry.path}`}>
                <code>{entry.path}</code> of {entry.file} has no value: the variable{' '}
                {entry.variables.join(', ')} is not set.
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 font-medium">What the catalog read</p>
        {catalog.report.length > 0 ? (
          <ul aria-label="Locations of the catalog" className="mt-2 list-disc pl-5">
            {catalog.report.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2">The config has no locations, the catalog is empty.</p>
        )}
      </div>
      <EmbeddedBackstageApp
        key={started.number}
        name="Configured portal"
        title={title}
        features={features}
        extensions={appExtensions}
        config={more}
        initialPath="/catalog"
      />
      <div className={`${panel} border-t`}>
        <p className="font-medium">What the app in the browser gets</p>
        <pre
          aria-label="Config of the app in the browser"
          className="mt-3 overflow-x-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          {stringify(visible)}
        </pre>
        <p className="mt-4 font-medium">What stays in the backend</p>
        <pre
          aria-label="Config that stays in the backend"
          className="mt-3 overflow-x-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          {stringify(backendConfig(data))}
        </pre>
      </div>
    </div>
  );
}
