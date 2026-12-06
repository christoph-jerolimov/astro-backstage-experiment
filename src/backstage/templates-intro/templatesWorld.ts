import { parseCatalog } from '../portal/parseCatalog';
import { catalogFiles } from '../portal/portalCatalog';
import type { TemplateEntity } from '../scaffolder/templateEntity';
import catalogInfo from './skeleton/catalog-info.yaml?raw';
import readme from './skeleton/README.md?raw';
import templateFile from './template.yaml?raw';

/** The template of the post, read from its file. */
export const template = parseCatalog(templateFile)[0] as TemplateEntity;

/** The files next to the template that the first step copies, by their path. */
export const skeleton = { 'catalog-info.yaml': catalogInfo, 'README.md': readme };

/** The entities of the shop, as their files have them, without the template of the portal. */
export const shopEntities = Object.values(catalogFiles)
  .flatMap(parseCatalog)
  .filter((entity) => entity.kind !== 'Template');
