import {
  coreExtensionData,
  createExtensionInput,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Card, CardBody, CardHeader, Text } from '@backstage/ui';
import { RiDashboardLine } from '@remixicon/react';
import type { JSX } from 'react';
import { DashboardWidgetBlueprint, type DashboardWidgetData } from './DashboardWidgetBlueprint';

interface Widget extends DashboardWidgetData {
  id: string;
  element: JSX.Element;
}

/** Renders whatever widgets are installed in the app, in a grid with two columns. */
function Dashboard({ widgets }: { widgets: Widget[] }) {
  return (
    <Box p="4">
      <div
        role="list"
        aria-label="Widgets"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 'var(--bui-space-4)',
        }}
      >
        {widgets.map((widget) => (
          <Card
            key={widget.id}
            role="listitem"
            aria-label={widget.title}
            style={{ gridColumn: widget.wide ? '1 / -1' : undefined }}
          >
            <CardHeader>
              <Text as="h2" weight="bold">
                {widget.title}
              </Text>
            </CardHeader>
            <CardBody>{widget.element}</CardBody>
          </Card>
        ))}
      </div>
    </Box>
  );
}

/**
 * The page of the dashboard. `makeWithOverrides` adds an input to the page blueprint: the
 * extension point for the widgets. The input declares the data every widget has to provide.
 */
const dashboardPage = PageBlueprint.makeWithOverrides({
  inputs: {
    widgets: createExtensionInput([
      coreExtensionData.reactElement,
      DashboardWidgetBlueprint.dataRefs.widget,
    ]),
  },
  factory(originalFactory, { inputs }) {
    // One entry per widget extension that is attached to the input and enabled.
    const widgets = inputs.widgets.map((widget) => ({
      id: widget.node.spec.id,
      ...widget.get(DashboardWidgetBlueprint.dataRefs.widget),
      element: widget.get(coreExtensionData.reactElement),
    }));
    return originalFactory({
      path: '/',
      title: 'Dashboard',
      icon: <RiDashboardLine />,
      routeRef: createRouteRef(),
      loader: async () => <Dashboard widgets={widgets} />,
    });
  },
});

/** The dashboard uses its own blueprint as well, for a widget that every app gets. */
const welcomeWidget = DashboardWidgetBlueprint.make({
  name: 'welcome',
  params: {
    title: 'Welcome',
    wide: true,
    loader: async () => (
      <Text as="p">Every card on this page is an extension, most of them from other plugins.</Text>
    ),
  },
});

export const dashboardPlugin = createFrontendPlugin({
  pluginId: 'dashboard',
  extensions: [dashboardPage, welcomeWidget],
});
