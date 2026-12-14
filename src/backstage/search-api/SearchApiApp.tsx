import catalogPlugin from '@backstage/plugin-catalog/alpha';
import searchPlugin from '@backstage/plugin-search/alpha';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { faqPlugin } from '../search/faqPlugin';
import { pagedSearchModule } from './pagedSearchModule';
import { queriesPlugin } from './queriesPlugin';

const features = [
  queriesPlugin,
  searchPlugin,
  pagedSearchModule,
  // The results of the search link to the pages of these two plugins.
  catalogPlugin,
  inMemoryCatalogModule,
  faqPlugin,
];

export default function SearchApiApp() {
  return <EmbeddedBackstageApp title="Search API app" features={features} />;
}
