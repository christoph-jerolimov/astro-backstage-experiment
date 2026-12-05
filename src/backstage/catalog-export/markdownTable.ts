import type { Entity } from '@backstage/catalog-model';

/** A column of the export: a path into the entity, and the title of the column. */
export interface Column {
  entityFilterKey: string;
  title?: string;
}

/** Reads `spec.type` and other paths from an entity. */
function valueAt(entity: Entity, path: string): string {
  let value: unknown = entity;
  for (const key of path.split('.')) {
    value = (value as Record<string, unknown> | undefined)?.[key];
  }
  return value === undefined ? '' : String(value).replaceAll('|', '\\|');
}

export function toMarkdownRow(cells: string[]): string {
  return `| ${cells.join(' | ')} |\n`;
}

export function toMarkdownRows(entities: Entity[], columns: Column[]) {
  return entities
    .map((entity) =>
      toMarkdownRow(columns.map((column) => valueAt(entity, column.entityFilterKey))),
    )
    .join('');
}
