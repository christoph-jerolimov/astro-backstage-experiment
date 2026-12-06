import type { Entity } from '@backstage/catalog-model';
import { addRelations } from '../portal/addRelations';
import org from '../portal/catalog/org.yaml?raw';
import shopFrontend from '../portal/catalog/shop-frontend.yaml?raw';
import shop from '../portal/catalog/shop.yaml?raw';
import { parseCatalog } from '../portal/parseCatalog';
import shopApi from './catalog/shop-api.yaml?raw';

/** The API that the website calls is not in the catalog of this post. */
function withoutApis(entity: Entity): Entity {
  const { consumesApis: _, ...spec } = entity.spec ?? {};
  return { ...entity, spec };
}

/**
 * The service of this post, with the annotation for Kubernetes. The website, the system and
 * the teams are the ones of the portal of the other posts. The website has no annotation.
 */
export const kubernetesEntities = addRelations(
  [shopApi, shopFrontend, shop, org].flatMap(parseCatalog).map(withoutApis),
);
