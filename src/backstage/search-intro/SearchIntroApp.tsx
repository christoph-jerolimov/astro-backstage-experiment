import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { searchApiRef } from '@backstage/plugin-search-react';
import searchPlugin from '@backstage/plugin-search/alpha';
import type { JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import { catalogExtensions, catalogFeaturesOf } from '../catalog-intro/catalogFeatures';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { portalEntities } from '../portal/portalCatalog';
import { faqPlugin } from '../search/faqPlugin';
import { createInMemorySearchApi } from '../search/inMemorySearchApi';
import { faqResultItemModule } from '../search-result-items/faqResultItemModule';
import { faqResultTypeModule } from '../search-result-types/faqResultTypeModule';
import { techDocsFeatures } from '../techdocs/inMemoryTechDocs';
import { buildIndex, collators } from './searchBackend';

/** What the search has to find: a catalog, the documentation of an entity, and a FAQ. */
const sources = [
  ...catalogFeaturesOf(portalEntities),
  ...techDocsFeatures,
  faqPlugin,
  // How the page shows a question of the FAQ, and the filter for the questions.
  faqResultItemModule,
  faqResultTypeModule,
];

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  ...catalogExtensions,
  // The reader of the documentation without its header and its own search field.
  { 'page:techdocs/reader': { config: { withoutHeader: true, withoutSearch: true } } },
  { 'page:techdocs': { config: { initialFilter: 'all' } } },
];

const cell = 'border-t border-slate-200 px-2 py-1 align-top dark:border-slate-800';

/**
 * A search page, and above it the part that a reader never sees in a portal: the collators
 * of the search backend and the documents of its index. A change of the collators builds
 * the index again and starts the app again.
 */
export default function SearchIntroApp() {
  const [types, setTypes] = useState(() => collators.map((collator) => collator.type));
  const index = useMemo(() => buildIndex(types), [types]);
  const features = useMemo(
    () => [
      ...sources,
      searchPlugin,
      createFrontendModule({
        pluginId: 'search',
        extensions: [
          ApiBlueprint.make({
            params: (defineParams) =>
              defineParams({
                api: searchApiRef,
                deps: {},
                factory: () => createInMemorySearchApi(index),
              }),
          }),
        ],
      }),
    ],
    [index],
  );

  return (
    <div>
      <div className="border-b border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <fieldset>
          <legend className="font-medium">Collators of the search backend</legend>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {collators.map((collator) => (
              <label key={collator.type} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={types.includes(collator.type)}
                  onChange={(event) =>
                    setTypes(
                      collators
                        .map((other) => other.type)
                        .filter((type) =>
                          type === collator.type ? event.target.checked : types.includes(type),
                        ),
                    )
                  }
                  className="size-4 accent-indigo-600"
                />
                {collator.label}
                <span className="text-slate-500 dark:text-slate-400">
                  {collator.documents.length} documents
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <details className="mt-3">
          <summary className="cursor-pointer font-medium">
            The index has {index.length} documents
          </summary>
          <div className="mt-2 max-h-72 overflow-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr>
                  {['Type', 'Title', 'Text', 'Location'].map((heading) => (
                    <th key={heading} className="px-2 py-1 font-medium">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {index.map(({ type, document }) => (
                  <tr key={`${type} ${document.location} ${document.title}`}>
                    <td className={`${cell} font-mono`}>{type}</td>
                    <td className={cell}>{document.title}</td>
                    <td className={cell}>{document.text}</td>
                    <td className={`${cell} font-mono`}>{document.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
      <EmbeddedBackstageApp
        key={types.join(' ')}
        title="Search app"
        features={features}
        extensions={extensions}
        initialPath="/search"
      />
    </div>
  );
}
