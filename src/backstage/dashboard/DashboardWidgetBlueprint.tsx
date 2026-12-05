import {
  coreExtensionData,
  createExtensionBlueprint,
  createExtensionDataRef,
  ExtensionBoundary,
} from '@backstage/frontend-plugin-api';
import type { JSX } from 'react';
import { z } from 'zod';

export interface DashboardWidgetParams {
  /** The title of the card around the widget. */
  title: string;
  /** A wide widget fills a whole row of the dashboard. */
  wide?: boolean;
  /** Loads the content of the widget when the dashboard is rendered. */
  loader: () => Promise<JSX.Element>;
}

export interface DashboardWidgetData {
  title: string;
  wide: boolean;
}

/**
 * Extensions exchange typed data. This ref is the type and the ID of what a widget tells the
 * dashboard about itself, in addition to its React element.
 */
const widgetDataRef = createExtensionDataRef<DashboardWidgetData>().with({
  id: 'dashboard.widget',
});

/**
 * A blueprint for widgets on the dashboard. Plugins create an extension with
 * `DashboardWidgetBlueprint.make({ params })`, everything else is decided here: the kind of
 * the extension, where it attaches, what it outputs and how it can be configured.
 */
export const DashboardWidgetBlueprint = createExtensionBlueprint({
  kind: 'dashboard-widget',
  // The `widgets` input of the dashboard page, see `dashboardPlugin.tsx`.
  attachTo: { id: 'page:dashboard', input: 'widgets' },
  output: [coreExtensionData.reactElement, widgetDataRef],
  // What an app can change in its `app-config.yaml`, without a change to the code of a widget.
  configSchema: {
    title: z.string().optional(),
    wide: z.boolean().optional(),
  },
  dataRefs: {
    widget: widgetDataRef,
  },
  *factory(params: DashboardWidgetParams, { config, node }) {
    yield widgetDataRef({
      title: config.title ?? params.title,
      wide: config.wide ?? params.wide ?? false,
    });
    // The boundary loads the widget lazily, and keeps an error in one widget away from the
    // rest of the dashboard.
    yield coreExtensionData.reactElement(ExtensionBoundary.lazy(node, params.loader));
  },
});
