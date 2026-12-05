import { createFrontendModule } from '@backstage/frontend-plugin-api';
import {
  CatalogExportConfigBlueprint,
  type CatalogExporter,
} from '@backstage/plugin-catalog/alpha';
import { catalogApiRef } from '@backstage/plugin-catalog-react';
import { toMarkdownRow, toMarkdownRows } from './markdownTable';

/** Writes the entities as a Markdown table, in the chunks that the catalog sends them. */
const markdownExporter: CatalogExporter = ({ apis, columns, streamRequest }) => {
  async function* generator() {
    yield toMarkdownRow(columns.map((column) => column.title ?? column.entityFilterKey));
    yield toMarkdownRow(columns.map(() => '---'));
    // The request has the filters that are selected on the page.
    for await (const entities of apis.get(catalogApiRef)!.streamEntities(streamRequest)) {
      yield toMarkdownRows(entities, columns);
    }
  }
  return { generator: generator(), contentType: 'text/markdown; charset=utf-8' };
};

export const markdownExportModule = createFrontendModule({
  pluginId: 'catalog',
  extensions: [
    CatalogExportConfigBlueprint.make({
      params: {
        exporters: { md: { label: 'Markdown', exporter: markdownExporter } },
        columns: [
          { entityFilterKey: 'metadata.title', title: 'Title' },
          { entityFilterKey: 'spec.type', title: 'Type' },
          { entityFilterKey: 'spec.lifecycle', title: 'Lifecycle' },
          { entityFilterKey: 'spec.owner', title: 'Owner' },
        ],
      },
    }),
  ],
});
