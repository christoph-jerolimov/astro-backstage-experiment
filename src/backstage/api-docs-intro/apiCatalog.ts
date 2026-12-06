import { addRelations } from '../portal/addRelations';
import org from '../portal/catalog/org.yaml?raw';
import shopFrontend from '../portal/catalog/shop-frontend.yaml?raw';
import shop from '../portal/catalog/shop.yaml?raw';
import { parseCatalog } from '../portal/parseCatalog';
import ordersApi from './catalog/orders-api.yaml?raw';
import payments from './catalog/payments.yaml?raw';
import shopApi from './catalog/shop-api.yaml?raw';

/**
 * The files of the catalog of this portal. The website, the system and the teams are the
 * ones of the portal of the other posts. The services and their APIs are of this post.
 */
export const catalogFiles = { ordersApi, shopApi, payments, shopFrontend, shop, org };

/** The entities as the catalog has them: read from the files, with relations. */
export const apiEntities = addRelations(Object.values(catalogFiles).flatMap(parseCatalog));
