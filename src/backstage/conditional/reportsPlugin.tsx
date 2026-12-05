import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  PluginHeaderActionBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiBarChartLine, RiDownloadLine, RiImageLine } from '@remixicon/react';

const reports = [
  { quarter: 'Q1', orders: 120 },
  { quarter: 'Q2', orders: 180 },
  { quarter: 'Q3', orders: 90 },
];

function ReportsTable() {
  return (
    <Box p="4">
      <Flex direction="column" gap="1" role="list" aria-label="Reports as a table">
        {reports.map((report) => (
          <Text key={report.quarter} as="p" role="listitem">
            {report.quarter}: {report.orders} orders
          </Text>
        ))}
      </Flex>
    </Box>
  );
}

function ReportsCharts() {
  return (
    <Box p="4">
      <Flex direction="column" gap="2" role="list" aria-label="Reports as charts">
        {reports.map((report) => (
          <Flex key={report.quarter} gap="2" align="center" role="listitem">
            <Text style={{ width: 24 }}>{report.quarter}</Text>
            <div
              role="img"
              aria-label={`${report.orders} orders`}
              style={{
                width: report.orders,
                height: 16,
                borderRadius: 4,
                background: 'var(--bui-bg-solid)',
              }}
            />
          </Flex>
        ))}
      </Flex>
    </Box>
  );
}

function ExportPage() {
  return (
    <Box p="4">
      <Text as="p" role="status">
        The export writes the reports of the year to a file.
      </Text>
    </Box>
  );
}

// The conditions. An extension with a condition that is not true is not a part of the app.
const charts = { featureFlags: { $contains: 'reports-charts' } };
const exports = { featureFlags: { $contains: 'reports-export' } };

/** The page that the plugin always had. It leaves when the flag for its replacement is on. */
const tablePage = PageBlueprint.make({
  if: { $not: charts },
  params: {
    path: '/',
    title: 'Reports',
    icon: <RiBarChartLine />,
    routeRef: createRouteRef(),
    loader: async () => <ReportsTable />,
  },
});

/** The replacement, at the same path. */
const chartsPage = PageBlueprint.make({
  name: 'charts',
  if: charts,
  params: {
    path: '/',
    title: 'Reports',
    icon: <RiBarChartLine />,
    routeRef: createRouteRef(),
    loader: async () => <ReportsCharts />,
  },
});

const exportPage = PageBlueprint.make({
  name: 'export',
  if: exports,
  params: {
    path: '/export',
    title: 'Export',
    icon: <RiDownloadLine />,
    routeRef: createRouteRef(),
    loader: async () => <ExportPage />,
  },
});

/** An action for the charts that needs the export: both flags have to be on. */
const exportChartsAction = PluginHeaderActionBlueprint.make({
  name: 'export-charts',
  if: { $all: [charts, exports] },
  params: {
    loader: async () => (
      <Button size="small" variant="secondary" iconStart={<RiImageLine />}>
        Export the charts
      </Button>
    ),
  },
});

export const reportsPlugin = createFrontendPlugin({
  pluginId: 'reports',
  // The flags of the plugin. The app registers them, and a viewer turns them on.
  featureFlags: [
    { name: 'reports-charts', description: 'Shows the reports as charts' },
    { name: 'reports-export', description: 'Adds a page that exports the reports' },
  ],
  extensions: [tablePage, chartsPage, exportPage, exportChartsAction],
});
