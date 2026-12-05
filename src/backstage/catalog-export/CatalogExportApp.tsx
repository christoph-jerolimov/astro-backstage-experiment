import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { markdownExportModule } from './markdownExportModule';

const features = [catalogPlugin, inMemoryCatalogModule, markdownExportModule];

const extensions = [
  ...smallCatalog,
  // The export is off by default.
  { 'page:catalog': { config: { exportSettings: { enabled: true } } } },
];

export default function CatalogExportApp() {
  return (
    <EmbeddedBackstageApp
      title="Catalog export app"
      features={features}
      extensions={extensions}
      initialPath={catalogPaths.index}
    />
  );
}
