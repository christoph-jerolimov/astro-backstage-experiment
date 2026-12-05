import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { RequirePermission, usePermission } from '@backstage/plugin-permission-react';
import { Box, Button, Flex, Text } from '@backstage/ui';
import { RiBillLine, RiDeleteBinLine, RiHistoryLine, RiMailSendLine } from '@remixicon/react';
import {
  invoiceAuditPermission,
  invoiceDeletePermission,
  invoiceRemindPermission,
} from './permissions';

const invoices = ['2041, paid', '2042, open', '2043, open'];

function InvoicesPage() {
  // Asks the permission API. The button is there for everybody, and only works for some.
  const remind = usePermission({ permission: invoiceRemindPermission });

  return (
    <Box p="4">
      <Flex direction="column" gap="4" align="start">
        <Flex direction="column" gap="1" role="list" aria-label="Invoices">
          {invoices.map((invoice) => (
            <Text key={invoice} as="p" role="listitem">
              Invoice {invoice}
            </Text>
          ))}
        </Flex>
        <Flex gap="2" align="center">
          <Button variant="primary" iconStart={<RiMailSendLine />} isDisabled={!remind.allowed}>
            Send reminders
          </Button>
          {/* Renders its children only for viewers with the permission. */}
          <RequirePermission
            permission={invoiceDeletePermission}
            errorPage={<Text color="secondary">Only admins delete invoices.</Text>}
          >
            <Button variant="secondary" iconStart={<RiDeleteBinLine />}>
              Delete paid invoices
            </Button>
          </RequirePermission>
        </Flex>
      </Flex>
    </Box>
  );
}

function AuditPage() {
  return (
    <Box p="4">
      <Text as="p" role="status">
        Invoice 2041 was paid on the first of December.
      </Text>
    </Box>
  );
}

const invoicesPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Invoices',
    icon: <RiBillLine />,
    routeRef: createRouteRef(),
    loader: async () => <InvoicesPage />,
  },
});

/** A page that is only a part of the app for viewers with the permission. */
const auditPage = PageBlueprint.make({
  name: 'audit',
  if: { permissions: { $contains: invoiceAuditPermission.name } },
  params: {
    path: '/audit',
    title: 'Audit log',
    icon: <RiHistoryLine />,
    routeRef: createRouteRef(),
    loader: async () => <AuditPage />,
  },
});

export const invoicesPlugin = createFrontendPlugin({
  pluginId: 'invoices',
  extensions: [invoicesPage, auditPage],
});
