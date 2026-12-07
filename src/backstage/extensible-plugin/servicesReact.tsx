import {
  createExtensionBlueprint,
  createExtensionDataRef,
  ExtensionBoundary,
} from '@backstage/frontend-plugin-api';
import type { JSX } from 'react';
import { z } from 'zod';

export interface Service {
  name: string;
  title: string;
  owner: string;
}

/** What a column gives to the table: a title, and the text of the cell for a service. */
export interface ServiceColumn {
  title: string;
  cell: (service: Service) => string;
}

const columnDataRef = createExtensionDataRef<ServiceColumn>().with({
  id: 'services.column',
});

/**
 * A column of the table of services. Its output is data and a function, and no React
 * element: the table draws the cells, so all columns look the same.
 */
export const ServiceColumnBlueprint = createExtensionBlueprint({
  kind: 'service-column',
  // The ID of the page and the name of its input, as strings. This file does not import
  // the plugin.
  attachTo: { id: 'page:services', input: 'columns' },
  output: [columnDataRef],
  dataRefs: { column: columnDataRef },
  configSchema: {
    title: z.string().optional(),
  },
  *factory(params: ServiceColumn, { config }) {
    yield columnDataRef({ ...params, title: config.title ?? params.title });
  },
});

/** The props that the page gives to a summary. They are part of the contract too. */
export interface ServiceSummaryProps {
  services: Service[];
}

const summaryDataRef = createExtensionDataRef<(props: ServiceSummaryProps) => JSX.Element>().with({
  id: 'services.summary',
});

/**
 * The line below the table. Its output is a component, because the page has to give it
 * the services as props.
 */
export const ServiceSummaryBlueprint = createExtensionBlueprint({
  kind: 'service-summary',
  attachTo: { id: 'page:services', input: 'summary' },
  output: [summaryDataRef],
  dataRefs: { summary: summaryDataRef },
  *factory(
    params: { loader: () => Promise<(props: ServiceSummaryProps) => JSX.Element> },
    { node },
  ) {
    // The boundary loads the component lazily, and keeps its errors in this extension.
    yield summaryDataRef(ExtensionBoundary.lazyComponent(node, params.loader));
  },
});
