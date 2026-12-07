import {
  ApiBlueprint,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import { catalogImportApiRef } from '@backstage/plugin-catalog-import';
import catalogImportPlugin from '@backstage/plugin-catalog-import/alpha';
import orgPlugin from '@backstage/plugin-org/alpha';
import type { JsonObject, JsonValue } from '@backstage/types';
import { useMemo, useState, useSyncExternalStore } from 'react';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { HOST } from './codeHost';
import { FakeImportApi } from './fakeImportApi';
import { createCompany, examples } from './importExamples';

const TITLE = 'Shop portal';

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  // Everybody is a guest here and owns nothing, so the list starts with all entities.
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
];

/** The code host of the company is a GitHub of its own, at another address. */
const config: JsonObject = {
  integrations: {
    github: [{ host: new URL(HOST).host, apiBaseUrl: `${HOST}/api/v3` }],
  },
};

/**
 * Writes an address into the field of the import page, as if a person typed it. Answers
 * false when the page with the field is not open.
 */
function typeAddress(url: string): boolean {
  const field = document.querySelector<HTMLInputElement>(
    `[data-backstage-app="${TITLE}"] input[name="url"]`,
  );
  if (!field) {
    return false;
  }
  // React keeps the value of an input itself, the setter of the element gets past that.
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(field, url);
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.focus();
  return true;
}

const button =
  'rounded-md bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';

/**
 * A portal with the catalog and the page "Register an existing component". The code host
 * and the catalog are objects in the browser. The panel below the portal has addresses to
 * try, the pull requests of the code host, and the locations that the catalog reads.
 */
export default function ImportIntroApp() {
  const [run, setRun] = useState(0);
  const [hint, setHint] = useState<string>();
  // A new run starts with a new code host and a new catalog.
  const { host, catalog } = useMemo(() => createCompany(), [run]);
  const { pullRequests } = useSyncExternalStore(host.subscribe, host.getState);
  const locations = useSyncExternalStore(catalog.subscribe, catalog.getLocations);

  const features = useMemo<FrontendFeature[]>(
    () => [
      ...catalogWith(catalog.api),
      orgPlugin,
      catalogImportPlugin,
      createFrontendModule({
        pluginId: 'catalog-import',
        extensions: [
          ApiBlueprint.make({
            params: (defineParams) =>
              defineParams({
                api: catalogImportApiRef,
                deps: {},
                factory: () =>
                  new FakeImportApi({ host, catalogApi: catalog.api, appTitle: TITLE }),
              }),
          }),
        ],
      }),
    ],
    [host, catalog],
  );

  return (
    <div>
      <EmbeddedBackstageApp
        key={run}
        title={TITLE}
        features={features}
        extensions={extensions}
        config={config}
        initialPath="/catalog-import"
      />
      <div
        id="code-host"
        className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
      >
        <p id="code-host-addresses" className="font-medium">
          Addresses at the code host of the company
        </p>
        <ul aria-labelledby="code-host-addresses" className="mt-3 space-y-3">
          {examples.map((example) => (
            <li key={example.url}>
              <code className="font-mono text-xs break-all">{example.url}</code>
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                <button
                  type="button"
                  className={button}
                  onClick={() =>
                    setHint(
                      typeAddress(example.url)
                        ? undefined
                        : 'Open "Register Existing Component" first. The field for the address is on its first step.',
                    )
                  }
                >
                  Use this address
                </button>
                <span className="text-slate-600 dark:text-slate-300">{example.note}</span>
              </div>
            </li>
          ))}
        </ul>
        {hint && (
          <p role="alert" className="mt-3 text-amber-700 dark:text-amber-400">
            {hint}
          </p>
        )}

        <p id="code-host-pull-requests" className="mt-5 font-medium">
          Pull requests at the code host
        </p>
        {pullRequests.length === 0 ? (
          <p role="status" className="mt-2 text-slate-600 dark:text-slate-300">
            No pull request so far.
          </p>
        ) : (
          <ul aria-labelledby="code-host-pull-requests" className="mt-2 space-y-2">
            {pullRequests.map((pullRequest) => (
              <li key={pullRequest.number} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span>
                  #{pullRequest.number} in <code>{pullRequest.repository.split('/').pop()}</code>:{' '}
                  {pullRequest.title} ({pullRequest.merged ? 'merged' : 'open'})
                </span>
                {!pullRequest.merged && (
                  <button
                    type="button"
                    className={button}
                    onClick={async () => {
                      host.merge(pullRequest.number);
                      // The catalog reads its locations again every few minutes. Here it
                      // does so at once.
                      await catalog.refresh();
                    }}
                  >
                    Merge pull request #{pullRequest.number}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}

        <p id="catalog-locations" className="mt-5 font-medium">
          Locations that the catalog reads: {locations.length}
        </p>
        <ol aria-labelledby="catalog-locations" className="mt-2 space-y-1">
          {locations.map((location) => (
            <li key={location}>
              <code className="font-mono text-xs break-all">{location}</code>
            </li>
          ))}
        </ol>

        <div className="mt-4">
          <button
            type="button"
            className={button}
            onClick={() => {
              setHint(undefined);
              setRun((earlier) => earlier + 1);
            }}
          >
            Start again
          </button>
        </div>
      </div>
    </div>
  );
}
