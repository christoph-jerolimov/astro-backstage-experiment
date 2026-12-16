import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Select, Switch, Text, TextField } from '@backstage/ui';
import { RiNotification3Line } from '@remixicon/react';
import { useState, type FormEvent } from 'react';
import { startUpload, statuses, toMessage, type Status, type ToastForm } from './toasts';

const timeouts = [
  { value: '0', label: 'stays' },
  { value: '5', label: '5 seconds' },
  { value: '15', label: '15 seconds' },
];

const initialForm: ToastForm = {
  title: 'The order is saved',
  description: '',
  status: 'success',
  seconds: 5,
  withLink: false,
};

function ToastsPage() {
  const toastApi = useApi(coreApis.toast);
  const [form, setForm] = useState(initialForm);
  // The function that ends the upload, while one runs.
  const [finishUpload, setFinishUpload] = useState<() => void>();

  const post = (event: FormEvent) => {
    event.preventDefault();
    // One method: the app shows the message at the bottom of the window.
    toastApi.post(toMessage(form));
  };

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <form onSubmit={post}>
          <Flex direction="column" gap="3">
            <Flex gap="3">
              <TextField
                label="Title"
                size="small"
                isRequired
                value={form.title}
                onChange={(title) => setForm({ ...form, title })}
              />
              <TextField
                label="Description"
                size="small"
                value={form.description}
                onChange={(description) => setForm({ ...form, description })}
              />
            </Flex>
            <Flex gap="3" align="end">
              <Select
                label="Status"
                size="small"
                options={statuses.map((value) => ({ value, label: value }))}
                value={form.status}
                onChange={(status) => setForm({ ...form, status: status as Status })}
              />
              <Select
                label="Timeout"
                size="small"
                options={timeouts}
                value={String(form.seconds)}
                onChange={(seconds) => setForm({ ...form, seconds: Number(seconds) })}
              />
              <Switch
                label="With a link"
                isSelected={form.withLink}
                onChange={(withLink) => setForm({ ...form, withLink })}
              />
              <Button type="submit" size="small" variant="primary">
                Post
              </Button>
            </Flex>
          </Flex>
        </form>
        <Flex gap="3" align="center">
          <Button
            size="small"
            variant="secondary"
            isDisabled={finishUpload !== undefined}
            onPress={() => {
              const finish = startUpload(toastApi, 'report.pdf');
              setFinishUpload(() => finish);
            }}
          >
            Start an upload
          </Button>
          <Button
            size="small"
            variant="secondary"
            isDisabled={finishUpload === undefined}
            onPress={() => {
              finishUpload?.();
              setFinishUpload(undefined);
            }}
          >
            Finish the upload
          </Button>
          <Text color="secondary">The plugin closes the toast of the upload itself.</Text>
        </Flex>
      </Flex>
    </Box>
  );
}

const toastsPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Toasts',
    icon: <RiNotification3Line />,
    routeRef: createRouteRef(),
    loader: async () => <ToastsPage />,
  },
});

export const toastsPlugin = createFrontendPlugin({
  pluginId: 'toasts',
  extensions: [toastsPage],
});
