import { catalogFiles } from '../api-docs-intro/apiCatalog';
import { addRelations } from '../portal/addRelations';
import { parseCatalog } from '../portal/parseCatalog';
import orderEvents from './catalog/order-events.yaml?raw';

/** The catalog of the app: the APIs of the post about the API docs, and one of a new type. */
export const eventsEntities = addRelations(
  [...Object.values(catalogFiles), orderEvents].flatMap(parseCatalog),
);
