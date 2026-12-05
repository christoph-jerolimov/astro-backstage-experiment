import type { TemplateEntityV1beta3 } from '@backstage/plugin-scaffolder-common';
import type { JsonObject } from '@backstage/types';

/**
 * A template as it is in the catalog. The type of the scaffolder only allows strings in the
 * output of a template, templates also have lists of links and texts there.
 */
export type TemplateEntity = Omit<TemplateEntityV1beta3, 'spec'> & {
  spec: Omit<TemplateEntityV1beta3['spec'], 'output'> & { output?: JsonObject };
};
