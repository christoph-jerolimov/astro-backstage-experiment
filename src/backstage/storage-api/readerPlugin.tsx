import {
  coreApis,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Select, Text, TextField } from '@backstage/ui';
import { RiBookOpenLine } from '@remixicon/react';
import { useState, type FormEvent } from 'react';
import { useStoredValue } from './useStoredValue';

const sizes = ['small', 'medium', 'large'];

/** The buckets of the plugin. The same name always leads to the same values. */
function useReaderBuckets() {
  const storageApi = useApi(coreApis.storage);
  // A bucket keeps the keys of a plugin apart from the keys of all other plugins.
  const settings = storageApi.forBucket('reader');
  // A bucket can have buckets of its own.
  const stats = settings.forBucket('stats');
  return { settings, stats };
}

/** Reads the values. It doesn't know the form, the storage tells it about every change. */
function Greeting() {
  const { settings, stats } = useReaderBuckets();
  const name = useStoredValue<string>(settings, 'name');
  const size = useStoredValue<string>(settings, 'textSize');
  const saves = useStoredValue<number>(stats, 'saves');

  return (
    <Flex direction="column" gap="1">
      <Text as="p" role="status" aria-label="Greeting">
        {name.presence === 'present' ? `Hello, ${name.value}.` : 'Hello, stranger.'} The text is{' '}
        {size.value ?? 'medium'}.
      </Text>
      <Text as="p" color="secondary" role="status" aria-label="Presence">
        name is {name.presence}, textSize is {size.presence}, saved {saves.value ?? 0} times.
      </Text>
    </Flex>
  );
}

function SettingsForm() {
  const { settings, stats } = useReaderBuckets();
  const [name, setName] = useState('');
  const size = useStoredValue<string>(settings, 'textSize');
  const saves = useStoredValue<number>(stats, 'saves');

  const save = async (event: FormEvent) => {
    event.preventDefault();
    // `set` takes any JSON value: text, a number, a list, an object.
    await settings.set('name', name);
    await stats.set('saves', (saves.value ?? 0) + 1);
  };

  return (
    <form onSubmit={save}>
      <Flex gap="3" align="end">
        <TextField label="Name" size="small" value={name} onChange={setName} />
        <Button type="submit" size="small" variant="primary" isDisabled={!name}>
          Save
        </Button>
        <Button size="small" variant="secondary" onPress={() => settings.remove('name')}>
          Forget the name
        </Button>
        <Select
          label="Text size"
          size="small"
          options={sizes.map((value) => ({ value, label: value }))}
          value={size.value ?? 'medium'}
          onChange={(value) => settings.set('textSize', String(value))}
        />
      </Flex>
    </form>
  );
}

function ReaderPage() {
  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Greeting />
        <SettingsForm />
      </Flex>
    </Box>
  );
}

const readerPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Reader',
    icon: <RiBookOpenLine />,
    routeRef: createRouteRef(),
    loader: async () => <ReaderPage />,
  },
});

export const readerPlugin = createFrontendPlugin({
  pluginId: 'reader',
  extensions: [readerPage],
});
