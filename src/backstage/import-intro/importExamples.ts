import { addRelations } from '../portal/addRelations';
import { parseCatalog } from '../portal/parseCatalog';
import { catalogFiles } from '../portal/portalCatalog';
import { catalogFileUrl, CodeHost, repositoryUrl } from './codeHost';
import { ImportCatalog } from './importCatalog';
import newsletter from './repos/newsletter.yaml?raw';
import payments from './repos/payments.yaml?raw';

/** The files of the post, to show them. */
export const repositoryFiles = { payments, newsletter };

/**
 * The repositories of the company, with the `catalog-info.yaml` of each. The repository of
 * the recommendations has none.
 */
const repositories: Record<string, string | undefined> = {
  'shop-frontend': catalogFiles.shopFrontend,
  'shop-api': catalogFiles.shopApi,
  'invoice-worker': catalogFiles.invoiceWorker,
  payments,
  newsletter,
  recommendations: undefined,
};

/** The repositories whose file is a location of the catalog from the start. */
const registered = ['shop-frontend', 'shop-api', 'invoice-worker'];

/** The system, the database and the teams are in the catalog without a repository here. */
const otherEntities = addRelations([catalogFiles.shop, catalogFiles.org].flatMap(parseCatalog));

export interface Example {
  /** The address to type into the import page. */
  url: string;
  /** What is at this address. */
  note: string;
}

/** The addresses that the panel of the post offers. */
export const examples: Example[] = [
  {
    url: catalogFileUrl(repositoryUrl('payments')),
    note: 'A service that is not in the catalog. The file has a component and an API.',
  },
  {
    url: catalogFileUrl(repositoryUrl('shop-frontend')),
    note: 'A file that the catalog already reads.',
  },
  {
    url: catalogFileUrl(repositoryUrl('newsletter')),
    note: 'A file with a mistake: the component has no owner.',
  },
  {
    url: repositoryUrl('recommendations'),
    note: 'A repository without a catalog-info.yaml.',
  },
];

/** A code host and a catalog as they are when the post is opened. */
export function createCompany() {
  const host = new CodeHost(repositories);
  const catalog = new ImportCatalog({
    host,
    entities: otherEntities,
    registered: registered.map((name) => catalogFileUrl(repositoryUrl(name))),
  });
  return { host, catalog };
}
