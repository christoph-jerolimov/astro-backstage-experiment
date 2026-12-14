import type { JsonValue } from '@backstage/types';
import { smallCatalog } from '../catalog/catalogConfig';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { inMemoryTechDocs } from '../techdocs/inMemoryTechDocs';
import { docsStorageModule } from './docsStorageModule';
import { storagePlugin } from './storagePlugin';

// The catalog and TechDocs without a backend. The module of this post comes after them, so
// its storage API replaces the one that they bring.
const features = [...inMemoryTechDocs, docsStorageModule, storagePlugin];

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  ...smallCatalog,
  // The list of the documentation starts with all of it, not with what the user owns.
  { 'page:techdocs': { config: { initialFilter: 'all' } } },
];

export default function TechDocsStorageApiApp() {
  return (
    <EmbeddedBackstageApp
      title="TechDocs storage API app"
      features={features}
      extensions={extensions}
    />
  );
}
