import type { AnalyzeResult } from '@backstage/plugin-catalog-import';
import { stringify } from 'yaml';

type GeneratedEntity = Extract<AnalyzeResult, { type: 'repository' }>['generatedEntities'][number];

/** What an analysis found, in one sentence. The two types of the result need different steps. */
export function describeAnalysis(result: AnalyzeResult): string {
  if (result.type === 'repository') {
    const names = result.generatedEntities.map((entity) => entity.metadata?.name).join(', ');
    return `A ${result.integrationType} repository without a catalog file. Suggested entities: ${names}.`;
  }
  const entities = result.locations.flatMap((location) => location.entities);
  const known = result.locations.filter((location) => location.exists);
  return `Catalog files: ${result.locations.length}. Entities: ${entities.length}. Files that the catalog reads already: ${known.length}.`;
}

/**
 * The content of the `catalog-info.yaml` for a pull request: the suggested entities with an
 * owner, as documents of one YAML file. The catalog does not accept a component without one.
 */
export function fileContentOf(entities: GeneratedEntity[], owner: string): string {
  return entities
    .map((entity) => stringify({ ...entity, spec: { ...entity.spec, owner } }))
    .join('---\n');
}
