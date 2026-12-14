import {
  alertApiRef,
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
  type AlertMessage,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Select, Text, TextField } from '@backstage/ui';
import { RiMegaphoneLine } from '@remixicon/react';
import { useEffect, useState } from 'react';
import { alertToToast } from './alertToToast';

const severities = ['success', 'info', 'warning', 'error'] as const;
const displays = ['permanent', 'transient'] as const;

function MessagesPage() {
  // The alert API has no entry in `coreApis`, only the deprecated export of its ref.
  const alertApi = useApi(alertApiRef);
  const toastApi = useApi(coreApis.toast);
  const errorApi = useApi(coreApis.error);

  const [message, setMessage] = useState('The export is done');
  const [severity, setSeverity] = useState<AlertMessage['severity']>('success');
  const [display, setDisplay] = useState<AlertMessage['display']>('permanent');
  const alert: AlertMessage = { message, severity, display };

  // Every part of the app can observe the alerts. The app itself does, to show them.
  const [seen, setSeen] = useState<AlertMessage[]>([]);
  useEffect(() => {
    const subscription = alertApi.alert$().subscribe((next) => setSeen((all) => [...all, next]));
    return () => subscription.unsubscribe();
  }, [alertApi]);

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex gap="3" align="end">
          <TextField label="Message" size="small" value={message} onChange={setMessage} />
          <Select
            label="Severity"
            size="small"
            options={severities.map((value) => ({ value, label: value }))}
            value={severity}
            onChange={(value) => setSeverity(value as AlertMessage['severity'])}
          />
          <Select
            label="Display"
            size="small"
            options={displays.map((value) => ({ value, label: value }))}
            value={display}
            onChange={(value) => setDisplay(value as AlertMessage['display'])}
          />
        </Flex>
        <Flex gap="3">
          <Button size="small" variant="primary" onPress={() => alertApi.post(alert)}>
            Post an alert
          </Button>
          <Button
            size="small"
            variant="secondary"
            onPress={() => toastApi.post(alertToToast(alert))}
          >
            Post a toast
          </Button>
          {/* The error API of the app posts an alert for every error that is not hidden. */}
          <Button
            size="small"
            variant="secondary"
            onPress={() => errorApi.post(new Error('The printer is on fire'))}
          >
            Post an error
          </Button>
        </Flex>
        <Text as="p" role="status" aria-label="The same message for the toast API">
          <code>toastApi.post({JSON.stringify(alertToToast(alert))})</code>
        </Text>
        <Flex direction="column" gap="1" role="list" aria-label="Alerts from alert$()">
          <Text as="h2" variant="body-medium" weight="bold">
            Alerts from alert$()
          </Text>
          {seen.length === 0 && <Text as="p">No alerts yet.</Text>}
          {seen.map((item, index) => (
            <Text key={index} as="p" role="listitem">
              <code>{JSON.stringify(item)}</code>
            </Text>
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}

const messagesPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Messages',
    icon: <RiMegaphoneLine />,
    routeRef: createRouteRef(),
    loader: async () => <MessagesPage />,
  },
});

export const messagesPlugin = createFrontendPlugin({
  pluginId: 'messages',
  extensions: [messagesPage],
});
