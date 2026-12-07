import {
  createExtensionInput,
  createFrontendPlugin,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Text } from '@backstage/ui';
import { RiServerLine } from '@remixicon/react';
import type { CSSProperties, JSX } from 'react';
import {
  ServiceColumnBlueprint,
  ServiceSummaryBlueprint,
  type Service,
  type ServiceColumn,
  type ServiceSummaryProps,
} from './servicesReact';

export const services: Service[] = [
  { name: 'shop-api', title: 'Shop API', owner: 'Team Checkout' },
  { name: 'shop-frontend', title: 'Shop frontend', owner: 'Team Storefront' },
  { name: 'invoice-worker', title: 'Invoice worker', owner: 'Team Checkout' },
];

/** The columns of the plugin itself. The columns of other plugins come after them. */
const ownColumns: ServiceColumn[] = [
  { title: 'Service', cell: (service) => service.title },
  { title: 'Owner', cell: (service) => service.owner },
];

const cellStyle: CSSProperties = {
  padding: '8px 16px 8px 0',
  textAlign: 'left',
  borderBottom: '1px solid var(--bui-border-1)',
};

/** The summary of the page for an app where no plugin has another one. */
function DefaultSummary({ services: all }: ServiceSummaryProps) {
  return <Text as="p">{all.length} services.</Text>;
}

function ServicesTable(props: {
  columns: ServiceColumn[];
  Summary: (props: ServiceSummaryProps) => JSX.Element;
}) {
  const columns = [...ownColumns, ...props.columns];
  return (
    <Box p="4">
      <table aria-label="Services" style={{ borderCollapse: 'collapse', marginBottom: 16 }}>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th key={index} scope="col" style={cellStyle}>
                <Text weight="bold">{column.title}</Text>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {services.map((service) => (
            <tr key={service.name}>
              {columns.map((column, index) => (
                <td key={index} style={cellStyle}>
                  <Text>{column.cell(service)}</Text>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div role="note" aria-label="Summary">
        <props.Summary services={services} />
      </div>
    </Box>
  );
}

/**
 * The page of the plugin. `makeWithOverrides` gives it two inputs. They are the
 * extension points of the plugin: what other plugins can add to this page.
 */
export const servicesPage = PageBlueprint.makeWithOverrides({
  inputs: {
    // Any number of columns, from any plugin.
    columns: createExtensionInput([ServiceColumnBlueprint.dataRefs.column]),
    // At most one summary. Without one, the page shows its own.
    summary: createExtensionInput([ServiceSummaryBlueprint.dataRefs.summary], {
      singleton: true,
      optional: true,
    }),
  },
  factory(originalFactory, { inputs }) {
    const columns = inputs.columns.map((column) =>
      column.get(ServiceColumnBlueprint.dataRefs.column),
    );
    const Summary = inputs.summary?.get(ServiceSummaryBlueprint.dataRefs.summary) ?? DefaultSummary;

    return originalFactory({
      path: '/services',
      title: 'Services',
      loader: async () => <ServicesTable columns={columns} Summary={Summary} />,
    });
  },
});

export const servicesPlugin = createFrontendPlugin({
  pluginId: 'services',
  title: 'Services',
  icon: <RiServerLine />,
  extensions: [servicesPage],
});
