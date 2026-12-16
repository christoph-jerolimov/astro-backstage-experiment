import catalogImportPlugin from '@backstage/plugin-catalog-import/alpha';
import type { JsonObject, JsonValue } from '@backstage/types';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { HOST } from '../import-intro/codeHost';
import { createCompany } from '../import-intro/importExamples';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { importApiModule } from './importApiModule';
import { importApiPlugin } from './importPlugin';

// The code host and the catalog of the app are objects in the browser.
const { host, catalog } = createCompany();

const features = [
  importApiPlugin,
  ...catalogWith(catalog.api),
  catalogImportPlugin,
  importApiModule(host),
];

const extensions: JsonValue[] = [
  // Everybody is a guest here and owns nothing, so the list of the catalog starts with all.
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
];

/** The code host of the company is a GitHub of its own, at another address. */
const config: JsonObject = {
  integrations: {
    github: [{ host: new URL(HOST).host, apiBaseUrl: `${HOST}/api/v3` }],
  },
};

/**
 * An app with a page that calls the catalog import API step by step, and the import page of
 * the plugin. Both use the same API, a module replaces it with one for a mock code host.
 */
export default function CatalogImportApiApp() {
  return (
    <EmbeddedBackstageApp
      title="Import API app"
      features={features}
      extensions={extensions}
      config={config}
    />
  );
}
