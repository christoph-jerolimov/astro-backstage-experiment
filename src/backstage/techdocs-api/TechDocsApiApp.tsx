import type { JsonValue } from '@backstage/types';
import { smallCatalog } from '../catalog/catalogConfig';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inMemoryTechDocs } from '../techdocs/inMemoryTechDocs';
import { docsInfoPlugin } from './docsInfoPlugin';

// The catalog and TechDocs with APIs that answer in the browser, and the plugin of this post.
const features = [...inMemoryTechDocs, docsInfoPlugin];

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  ...smallCatalog,
  // The list of the documentation starts with all of it, not with what the user owns.
  { 'page:techdocs': { config: { initialFilter: 'all' } } },
];

export default function TechDocsApiApp() {
  return (
    <EmbeddedBackstageApp title="TechDocs API app" features={features} extensions={extensions} />
  );
}
