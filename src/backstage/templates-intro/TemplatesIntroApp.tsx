import type { JsonValue } from '@backstage/types';
import { useMemo, useSyncExternalStore } from 'react';
import { MutableCatalog } from '../catalog/MutableCatalog';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { catalogWith, scaffolderWith } from '../scaffolder/inMemoryScaffolder';
import { smallScaffolder } from '../scaffolder/scaffolderConfig';
import { shopEntities, skeleton, template } from './templatesWorld';
import { browserActions, Repositories } from './world';

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  ...smallScaffolder,
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
];

/** The repositories that the template of the app has made, below the app. */
function RepositoriesPanel({ repositories }: { repositories: Repositories }) {
  const all = useSyncExternalStore(repositories.subscribe, repositories.getAll);

  return (
    <div className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
      <p id="repositories" className="font-medium">
        Repositories that the template has made: {all.length}
      </p>
      {all.length === 0 ? (
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          None yet. Run the template, and its repository is here.
        </p>
      ) : (
        <ul aria-labelledby="repositories" className="mt-3 space-y-4">
          {all.map((repository) => (
            <li key={repository.slug}>
              <p>
                <code className="font-mono font-medium">{repository.slug}</code>{' '}
                <span className="text-slate-600 dark:text-slate-300">{repository.description}</span>
              </p>
              {repository.files.map((file) => (
                <details key={file.path} className="mt-2">
                  <summary className="cursor-pointer font-mono text-xs">{file.path}</summary>
                  <pre className="mt-2 overflow-x-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200">
                    {file.content}
                  </pre>
                </details>
              ))}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * A catalog and the scaffolder with one template. The template does its work in the browser:
 * it makes a repository in the list below the app, and a component in the catalog of the app.
 */
export default function TemplatesIntroApp() {
  const { features, repositories } = useMemo(() => {
    const world = { repositories: new Repositories(), catalog: new MutableCatalog(shopEntities) };
    world.catalog.register([template]);
    return {
      repositories: world.repositories,
      features: [
        ...catalogWith(world.catalog.api),
        ...scaffolderWith([template], browserActions({ skeleton, ...world })),
      ],
    };
  }, []);

  return (
    <div>
      <EmbeddedBackstageApp
        title="Templates app"
        features={features}
        extensions={extensions}
        initialPath="/create"
      />
      <RepositoriesPanel repositories={repositories} />
    </div>
  );
}
