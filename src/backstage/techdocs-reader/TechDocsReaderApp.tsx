import type { JsonValue } from '@backstage/types';
import { smallCatalog } from '../catalog/catalogConfig';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inMemoryTechDocs, techdocsPaths } from '../techdocs/inMemoryTechDocs';

const features = inMemoryTechDocs;

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  ...smallCatalog,
  // The reader without its header and without the search in the documentation.
  { 'page:techdocs/reader': { config: { withoutHeader: true, withoutSearch: true } } },
  // The list of the documentation starts with all of it, not with what the user owns.
  { 'page:techdocs': { config: { initialFilter: 'all' } } },
];

export default function TechDocsReaderApp() {
  return (
    <EmbeddedBackstageApp
      title="TechDocs reader app"
      features={features}
      extensions={extensions}
      initialPath={techdocsPaths.reader}
    />
  );
}
