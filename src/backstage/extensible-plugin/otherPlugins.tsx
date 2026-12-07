import { createFrontendPlugin } from '@backstage/frontend-plugin-api';
import { Text } from '@backstage/ui';
import { ServiceColumnBlueprint, ServiceSummaryBlueprint } from './servicesReact';

const onCall: Record<string, string> = {
  'Team Checkout': 'Grace Hopper',
  'Team Storefront': 'Ada Lovelace',
};

/** A plugin without a page of its own. Its only extension is a column for the table. */
export const onCallPlugin = createFrontendPlugin({
  pluginId: 'on-call',
  extensions: [
    ServiceColumnBlueprint.make({
      params: {
        title: 'On call',
        cell: (service) => onCall[service.owner] ?? 'Nobody',
      },
    }),
  ],
});

const costPerMonth: Record<string, number> = {
  'shop-api': 420,
  'shop-frontend': 180,
  'invoice-worker': 95,
};

/** A column, and a summary that replaces the one of the page. */
export const costsPlugin = createFrontendPlugin({
  pluginId: 'costs',
  extensions: [
    ServiceColumnBlueprint.make({
      params: {
        title: 'Cost per month',
        cell: (service) => `${costPerMonth[service.name] ?? 0} €`,
      },
    }),
    ServiceSummaryBlueprint.make({
      params: {
        loader: async () =>
          function CostSummary({ services }) {
            const total = services.reduce(
              (sum, service) => sum + (costPerMonth[service.name] ?? 0),
              0,
            );
            return (
              <Text as="p">
                {services.length} services cost {total} € per month.
              </Text>
            );
          },
      },
    }),
  ],
});

const greenTests: Record<string, boolean> = {
  'shop-api': true,
  'shop-frontend': false,
  'invoice-worker': true,
};

/** A second plugin with a summary. The input of the page takes only one. */
export const qualityPlugin = createFrontendPlugin({
  pluginId: 'quality',
  extensions: [
    ServiceColumnBlueprint.make({
      params: {
        title: 'Tests',
        cell: (service) => (greenTests[service.name] ? 'Green' : 'Red'),
      },
    }),
    ServiceSummaryBlueprint.make({
      params: {
        loader: async () =>
          function QualitySummary({ services }) {
            const green = services.filter((service) => greenTests[service.name]).length;
            return (
              <Text as="p">
                {green} of {services.length} services have green tests.
              </Text>
            );
          },
      },
    }),
  ],
});
