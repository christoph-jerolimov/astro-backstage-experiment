import {
  AppRootElementBlueprint,
  coreApis,
  createFrontendModule,
  useApi,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { useEffect, useMemo, useState } from 'react';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { createOnCallBackend } from '../first-plugin/onCallBackend';
import { onCallPlugin as migrated } from '../first-plugin/step3';
import { backendFetchModule } from '../identity/backendFetchModule';
import converted from './step1Converted';
import withBlueprints from './step2Blueprints';

const steps = [
  {
    label: '1. Converted',
    description:
      'The old plugin, converted. No line of the plugin changed, and it runs in a new app.',
    plugin: converted,
  },
  {
    label: '2. Blueprints',
    description:
      'A new plugin with blueprints around the old components. The page has the header of the app.',
    plugin: withBlueprints,
  },
  {
    label: '3. Migrated',
    description:
      'The components use the new APIs and Backstage UI. Nothing of the old system is left.',
    plugin: migrated,
  },
];

/** Tells the blog which extensions of the on-call plugin are in the app. */
function reportExtensionsModule(onExtensions: (ids: string[]) => void) {
  function Report() {
    const appTreeApi = useApi(coreApis.appTree);
    useEffect(() => {
      const { tree } = appTreeApi.getTree();
      const ids = [...tree.nodes.values()]
        .filter((node) => node.spec.plugin.pluginId === 'on-call')
        .map((node) => node.spec.id)
        .sort();
      onExtensions(ids);
    }, [appTreeApi]);
    return null;
  }
  return createFrontendModule({
    pluginId: 'app',
    extensions: [
      AppRootElementBlueprint.make({ name: 'report-extensions', params: { element: <Report /> } }),
    ],
  });
}

const backend = createOnCallBackend({ down: false, onRequest: () => {} });

/**
 * The "On call" plugin at three steps of its migration. The app is the same new app at
 * every step, with the catalog. The panel lists the extensions that the plugin has.
 */
export default function MigrationApp() {
  const [step, setStep] = useState(0);
  const [page, setPage] = useState<'plugin' | 'catalog'>('plugin');
  const [extensions, setExtensions] = useState<string[]>([]);

  const features = useMemo<FrontendFeature[]>(
    () => [
      catalogPlugin,
      inMemoryCatalogModule,
      steps[step].plugin,
      backendFetchModule({ backend, withToken: true }),
      reportExtensionsModule(setExtensions),
    ],
    [step],
  );

  return (
    <div>
      <ConfigChoices
        label="The step of the migration"
        choices={steps}
        selected={step}
        onSelect={setStep}
      />
      {/* The old `<Page>` is a `<main>` as high as the window. Here it is as high as its content. */}
      <style>{'.migration-app main { height: auto; }'}</style>
      <div className="migration-app">
        <EmbeddedBackstageApp
          key={`${step}-${page}`}
          title="App with a plugin in migration"
          features={features}
          extensions={smallCatalog}
          initialPath={page === 'plugin' ? '/on-call' : catalogPaths.shopApi}
        />
      </div>
      <div
        id="migration-extensions"
        className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
      >
        <p className="font-medium">The extensions of the plugin in the app</p>
        <ul aria-label="Extensions of the plugin" className="mt-3 space-y-1">
          {extensions.map((id) => (
            <li key={id}>
              <code>{id}</code>
            </li>
          ))}
        </ul>
        <div role="group" aria-label="The page to start on" className="mt-4 flex gap-4">
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="migration-page"
              checked={page === 'plugin'}
              onChange={() => setPage('plugin')}
            />
            Start on the page of the plugin
          </label>
          <label className="flex items-center gap-2">
            <input
              type="radio"
              name="migration-page"
              checked={page === 'catalog'}
              onChange={() => setPage('catalog')}
            />
            Start on a component, with the card
          </label>
        </div>
      </div>
    </div>
  );
}
