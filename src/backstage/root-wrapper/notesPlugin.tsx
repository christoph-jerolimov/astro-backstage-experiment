import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Flex, Switch, Text, TextField } from '@backstage/ui';
import { RiSettings3Line, RiStickyNoteLine } from '@remixicon/react';
import { useState } from 'react';
import { useReadOnlyMode } from './readOnlyMode';

function NotePage() {
  const { readOnly } = useReadOnlyMode();
  const [note, setNote] = useState('Remember the milk');
  return (
    <Box p="4">
      <Flex direction="column" gap="2">
        <TextField label="Note" value={note} onChange={setNote} isDisabled={readOnly} />
        <Text as="p" color="secondary" role="status">
          {readOnly ? 'The note can not be changed.' : 'The note can be changed.'}
        </Text>
      </Flex>
    </Box>
  );
}

function ModePage() {
  const { readOnly, setReadOnly } = useReadOnlyMode();
  return (
    <Box p="4">
      <Switch label="Read-only mode" isSelected={readOnly} onChange={setReadOnly} />
    </Box>
  );
}

const notePage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Note',
    icon: <RiStickyNoteLine />,
    routeRef: createRouteRef(),
    loader: async () => <NotePage />,
  },
});

const modePage = PageBlueprint.make({
  name: 'mode',
  params: {
    path: '/mode',
    title: 'Mode',
    icon: <RiSettings3Line />,
    routeRef: createRouteRef(),
    loader: async () => <ModePage />,
  },
});

export const notesPlugin = createFrontendPlugin({
  pluginId: 'notes',
  extensions: [notePage, modePage],
});
