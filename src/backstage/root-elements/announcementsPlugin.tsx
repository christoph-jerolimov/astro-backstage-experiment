import {
  ApiBlueprint,
  AppRootElementBlueprint,
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  useApi,
} from '@backstage/frontend-plugin-api';
import { Alert, Box, Button, Flex, Text, TextField } from '@backstage/ui';
import { RiArchiveLine, RiMegaphoneLine } from '@remixicon/react';
import { useState, useSyncExternalStore, type FormEvent } from 'react';
import { announcementApiRef, createAnnouncementApi } from './announcementApi';

/**
 * Rendered once at the root of the app, next to its layout and on every page. The element
 * shows nothing until there is an announcement.
 */
function AnnouncementBanner() {
  const announcementApi = useApi(announcementApiRef);
  const announcement = useSyncExternalStore(
    announcementApi.subscribe,
    announcementApi.getAnnouncement,
  );
  if (!announcement) {
    return null;
  }
  return (
    <Alert
      role="alert"
      status="info"
      icon
      title={announcement}
      customActions={
        <Button size="small" variant="tertiary" onPress={announcementApi.dismiss}>
          Dismiss
        </Button>
      }
    />
  );
}

function PublishPage() {
  const announcementApi = useApi(announcementApiRef);
  const [text, setText] = useState('');

  const publish = (event: FormEvent) => {
    event.preventDefault();
    announcementApi.publish(text);
    setText('');
  };

  return (
    <Box p="4">
      <form onSubmit={publish}>
        <Flex gap="2" align="end">
          <TextField label="Announcement" size="small" value={text} onChange={setText} />
          <Button type="submit" size="small" variant="primary">
            Publish
          </Button>
        </Flex>
      </form>
    </Box>
  );
}

function ArchivePage() {
  return (
    <Box p="4">
      <Text as="p">
        This page knows nothing about announcements. The banner above the app is not part of a page,
        it stays where it is.
      </Text>
    </Box>
  );
}

const announcementApi = ApiBlueprint.make({
  params: (defineParams) =>
    defineParams({
      api: announcementApiRef,
      deps: {},
      factory: () => createAnnouncementApi('The app moves to a new cluster on Friday.'),
    }),
});

/** The element is created once, it has no props. Its state comes from the utility API. */
const announcementBanner = AppRootElementBlueprint.make({
  name: 'banner',
  params: {
    element: <AnnouncementBanner />,
  },
});

const publishPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Publish',
    icon: <RiMegaphoneLine />,
    routeRef: createRouteRef(),
    loader: async () => <PublishPage />,
  },
});

const archivePage = PageBlueprint.make({
  name: 'archive',
  params: {
    path: '/archive',
    title: 'Archive',
    icon: <RiArchiveLine />,
    routeRef: createRouteRef(),
    loader: async () => <ArchivePage />,
  },
});

export const announcementsPlugin = createFrontendPlugin({
  pluginId: 'announcements',
  extensions: [announcementApi, announcementBanner, publishPage, archivePage],
});
