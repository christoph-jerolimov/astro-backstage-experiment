import { parseEntityRef } from '@backstage/catalog-model';
import type { TechDocsApi } from '@backstage/plugin-techdocs-react';

/** What the TechDocs API knows about the documentation of an entity. */
export interface DocsInfo {
  /** From `getTechDocsMetadata`: the name and the description of the documentation. */
  site?: { name: string; description: string };
  /** From `getEntityMetadata`: the parts of the entity that the page shows. */
  entity?: { title: string; owner: string; lifecycle: string; source: string };
  /** The message of the error of the first method that failed. */
  error?: string;
}

/** Calls the two methods of the TechDocs API that take an entity, at the same time. */
export async function loadDocsInfo(techdocsApi: TechDocsApi, entityRef: string): Promise<DocsInfo> {
  try {
    // The methods take the three parts of an entity ref, not the string.
    const ref = parseEntityRef(entityRef);
    const [site, entity] = await Promise.all([
      techdocsApi.getTechDocsMetadata(ref),
      techdocsApi.getEntityMetadata(ref),
    ]);
    return {
      site: { name: site.site_name, description: site.site_description },
      entity: {
        title: entity.metadata.title ?? entity.metadata.name,
        owner: String(entity.spec?.owner ?? ''),
        lifecycle: String(entity.spec?.lifecycle ?? ''),
        // Where the backend found the Markdown files. An entity can also only say where
        // they are, with its annotation.
        source:
          entity.locationMetadata?.target ??
          entity.metadata.annotations?.['backstage.io/techdocs-ref'] ??
          '',
      },
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}
