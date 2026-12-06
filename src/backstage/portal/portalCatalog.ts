import type { SearchResult } from '@backstage/plugin-search-common';
import type { TemplateEntity } from '../scaffolder/templateEntity';
import { addRelations } from './addRelations';
import invoiceWorker from './catalog/invoice-worker.yaml?raw';
import org from './catalog/org.yaml?raw';
import shopApi from './catalog/shop-api.yaml?raw';
import shopFrontend from './catalog/shop-frontend.yaml?raw';
import shop from './catalog/shop.yaml?raw';
import template from './catalog/template.yaml?raw';
import { parseCatalog } from './parseCatalog';

/**
 * The files that the catalog of the portal reads. In a company they are in the repositories
 * of the teams, next to the code that they describe.
 */
export const catalogFiles = {
  shopFrontend,
  shopApi,
  invoiceWorker,
  shop,
  org,
  template,
};

/** All entities of the portal, as the catalog has them: read from the files, with relations. */
export const portalEntities = addRelations(Object.values(catalogFiles).flatMap(parseCatalog));

/** The templates of the scaffolder are entities of the catalog. */
export const portalTemplates = portalEntities.filter(
  (entity): entity is TemplateEntity => entity.kind === 'Template',
);

const searchedKinds = ['Component', 'API', 'System', 'Resource', 'Template'];

/** What the search backend has in its index for the catalog: one document for an entity. */
export const portalSearchIndex: SearchResult[] = portalEntities
  .filter((entity) => searchedKinds.includes(entity.kind))
  .map((entity) => ({
    type: 'software-catalog',
    document: {
      title: entity.metadata.title ?? entity.metadata.name,
      text: entity.metadata.description ?? '',
      location: `/catalog/default/${entity.kind.toLowerCase()}/${entity.metadata.name}`,
      kind: entity.kind,
      type: String(entity.spec?.type ?? ''),
      lifecycle: String(entity.spec?.lifecycle ?? ''),
      owner: String(entity.spec?.owner ?? ''),
    },
  }));
