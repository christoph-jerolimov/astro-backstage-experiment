import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import {
  permissionApiRef,
  RequirePermission,
  usePermission,
} from '@backstage/plugin-permission-react';
import { Box, Button, Flex, Select, Text, TextField } from '@backstage/ui';
import { RiFileChartLine } from '@remixicon/react';
import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { permissionLogApiRef } from './memoryPermissionModule';
import {
  reportCreatePermission,
  reportDeletePermission,
  reportPermissions,
} from './reportPermissions';
import { reports, type Report } from './reportPolicy';

function ReportRow({ report }: { report: Report }) {
  // The hook calls `authorize` of the permission API, and keeps the answer in a cache.
  const { allowed, loading } = usePermission({
    permission: reportDeletePermission,
    resourceRef: report.ref,
  });
  const [deleted, setDeleted] = useState(false);

  return (
    <Flex gap="3" align="center" role="listitem">
      <Text style={{ minWidth: '16rem' }}>
        {report.title} ({report.ref}), by {report.owner}
        {deleted && ', deleted'}
      </Text>
      <Button
        size="small"
        variant="secondary"
        isDisabled={loading || !allowed || deleted}
        onPress={() => setDeleted(true)}
      >
        Delete {report.title}
      </Button>
    </Flex>
  );
}

/** Calls the permission API without the hook. */
function AuthorizeForm() {
  const permissionApi = useApi(permissionApiRef);
  const [name, setName] = useState(reportDeletePermission.name);
  const [resourceRef, setResourceRef] = useState('report:q4');
  const [answer, setAnswer] = useState<{ value?: string; error?: string }>();

  const authorize = async (event: FormEvent) => {
    event.preventDefault();
    const permission = reportPermissions.find((candidate) => candidate.name === name)!;
    try {
      // One request, one decision. An empty field is a request without a resource.
      const decision = await permissionApi.authorize({
        permission,
        resourceRef: resourceRef || undefined,
      });
      setAnswer({ value: JSON.stringify(decision) });
    } catch (error) {
      setAnswer({ error: String(error) });
    }
  };

  return (
    <form onSubmit={authorize}>
      <Flex direction="column" gap="3">
        <Flex gap="3" align="end">
          <Select
            label="Permission"
            size="small"
            options={reportPermissions.map(({ name: value }) => ({ value, label: value }))}
            value={name}
            onChange={(value) => setName(String(value))}
          />
          <TextField
            label="Resource ref"
            size="small"
            value={resourceRef}
            onChange={setResourceRef}
          />
          <Button type="submit" size="small" variant="primary">
            Authorize
          </Button>
        </Flex>
        {answer?.value && (
          <Text as="p" role="status" aria-label="Decision">
            <code>{answer.value}</code>
          </Text>
        )}
        {answer?.error && (
          <Text as="p" color="danger" role="alert">
            {answer.error}
          </Text>
        )}
      </Flex>
    </form>
  );
}

/** Lists what the permission API of this app was asked. */
function AuthorizeCalls() {
  const log = useApi(permissionLogApiRef);
  const calls = useSyncExternalStore(log.subscribe, log.getCalls);

  return (
    <Flex direction="column" gap="1" role="list" aria-label="Calls of authorize">
      {calls.map((call, index) => (
        <Text key={index} as="p" role="listitem">
          <code>{call}</code>
        </Text>
      ))}
    </Flex>
  );
}

function ReportsPage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="5">
        <Flex direction="column" gap="2" align="start">
          <Flex direction="column" gap="2" role="list" aria-label="Reports">
            {reports.map((report) => (
              <ReportRow key={report.ref} report={report} />
            ))}
          </Flex>
          {/* The component uses the same hook. It renders nothing until the answer is there. */}
          <RequirePermission
            permission={reportCreatePermission}
            errorPage={<Text color="secondary">You may not create reports.</Text>}
          >
            <Button size="small" variant="primary">
              New report
            </Button>
          </RequirePermission>
        </Flex>
        <Flex direction="column" gap="2">
          <Text as="h2" variant="body-large" weight="bold">
            Ask the permission API
          </Text>
          <AuthorizeForm />
        </Flex>
        <Flex direction="column" gap="2">
          <Text as="h2" variant="body-large" weight="bold">
            Calls of authorize
          </Text>
          <AuthorizeCalls />
        </Flex>
      </Flex>
    </Box>
  );
}

const reportsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Reports',
    icon: <RiFileChartLine />,
    routeRef: createRouteRef(),
    loader: async () => <ReportsPage />,
  },
});

export const reportsPlugin = createFrontendPlugin({
  pluginId: 'reports',
  extensions: [reportsPage],
});
