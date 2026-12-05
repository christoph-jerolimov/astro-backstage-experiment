import catalogPlugin from '@backstage/plugin-catalog/alpha';
import searchPlugin from '@backstage/plugin-search/alpha';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import { faqPlugin } from './faqPlugin';
import { inMemorySearchModule } from './inMemorySearchModule';

/**
 * What the apps of the posts about the search blueprints have in common: the search plugin and
 * the catalog plugin, both without a backend, and a plugin with a FAQ.
 */
export const searchFeatures = [
  catalogPlugin,
  inMemoryCatalogModule,
  searchPlugin,
  inMemorySearchModule,
  faqPlugin,
];
