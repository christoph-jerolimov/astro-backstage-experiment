import {
  coreExtensionData,
  createExtension,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  SubPageBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Text } from '@backstage/ui';
import { RiStickyNoteLine } from '@remixicon/react';

const Note = ({ text }: { text: string }) => (
  <Box p="4">
    <Text as="p">{text}</Text>
  </Box>
);

/** A plugin that is in the app to give the tree something to show. */
export const notesPlugin = createFrontendPlugin({
  pluginId: 'notes',
  extensions: [
    // A page without a loader shows its sub-pages as tabs.
    PageBlueprint.make({
      params: {
        path: '/notes',
        title: 'Notes',
        icon: <RiStickyNoteLine />,
        routeRef: createRouteRef(),
      },
    }),
    SubPageBlueprint.make({
      name: 'recent',
      params: {
        path: 'recent',
        title: 'Recent',
        loader: async () => <Note text="Buy milk. Call the plumber." />,
      },
    }),
    SubPageBlueprint.make({
      name: 'archive',
      params: {
        path: 'archive',
        title: 'Archive',
        loader: async () => <Note text="Renew the passport." />,
      },
    }),
    // Turned off in its definition. The config of an app can turn it on.
    PageBlueprint.make({
      name: 'trash',
      disabled: true,
      params: {
        path: '/trash',
        title: 'Trash',
        loader: async () => <Note text="The trash is empty." />,
      },
    }),
    // A card for the page of an entity. This app has no catalog: the parent is missing.
    createExtension({
      kind: 'entity-card',
      name: 'notes',
      attachTo: { id: 'entity-content:catalog/overview', input: 'cards' },
      output: [coreExtensionData.reactElement],
      factory: () => [coreExtensionData.reactElement(<Note text="The notes of an entity." />)],
    }),
  ],
});
