import {
  createFrontendPlugin,
  createRouteRef,
  PageBlueprint,
  PluginHeaderActionBlueprint,
  PluginWrapperBlueprint,
} from '@backstage/frontend-plugin-api';
import { Box, Checkbox, Flex, Text } from '@backstage/ui';
import { RiBookmarkLine, RiBookOpenLine } from '@remixicon/react';
import { createContext, useContext, useState, type ReactNode } from 'react';

const guides = ['Getting started', 'Writing plugins', 'Extension blueprints', 'Utility APIs'];

interface Bookmarks {
  bookmarked: string[];
  toggle(guide: string): void;
}

const BookmarksContext = createContext<Bookmarks | undefined>(undefined);

function useBookmarks(): Bookmarks {
  const bookmarks = useContext(BookmarksContext);
  if (!bookmarks) {
    throw new Error('The bookmarks are only available in extensions of the bookmarks plugin');
  }
  return bookmarks;
}

/**
 * Called in one place of the app, however many extensions of the plugin are on the screen. It
 * is a hook: it can keep state and use other hooks, like `useApi`.
 */
function useBookmarksValue(): Bookmarks {
  const [bookmarked, setBookmarked] = useState(['Writing plugins']);
  return {
    bookmarked,
    toggle: (guide) =>
      setBookmarked((current) =>
        current.includes(guide) ? current.filter((other) => other !== guide) : [...current, guide],
      ),
  };
}

/** Rendered around every extension of the plugin, with the value of the hook above. */
function BookmarksProvider({ value, children }: { value: Bookmarks; children: ReactNode }) {
  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
}

function GuidesPage() {
  const { bookmarked, toggle } = useBookmarks();
  return (
    <Box p="4">
      <Flex direction="column" gap="2" role="list" aria-label="Guides">
        {guides.map((guide) => (
          <div key={guide} role="listitem">
            <Checkbox isSelected={bookmarked.includes(guide)} onChange={() => toggle(guide)}>
              {guide}
            </Checkbox>
          </div>
        ))}
      </Flex>
    </Box>
  );
}

function BookmarksPage() {
  const { bookmarked } = useBookmarks();
  return (
    <Box p="4">
      <Flex direction="column" gap="2" role="list" aria-label="Bookmarks">
        {bookmarked.map((guide) => (
          <Text key={guide} as="p" role="listitem">
            {guide}
          </Text>
        ))}
      </Flex>
    </Box>
  );
}

function BookmarkCount() {
  const { bookmarked } = useBookmarks();
  return (
    <Text role="status" color="secondary">
      {bookmarked.length} bookmarked
    </Text>
  );
}

/**
 * Wraps all extensions of the plugin: both pages and the header action. The loader allows to
 * load the provider, and the libraries it needs, only when the plugin is rendered.
 */
const bookmarksWrapper = PluginWrapperBlueprint.make({
  params: (defineParams) =>
    defineParams({
      loader: async () => ({
        component: BookmarksProvider,
        useWrapperValue: useBookmarksValue,
      }),
    }),
});

const guidesPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Guides',
    icon: <RiBookOpenLine />,
    routeRef: createRouteRef(),
    loader: async () => <GuidesPage />,
  },
});

const bookmarksPage = PageBlueprint.make({
  name: 'bookmarks',
  params: {
    path: '/bookmarks',
    title: 'Bookmarks',
    icon: <RiBookmarkLine />,
    routeRef: createRouteRef(),
    loader: async () => <BookmarksPage />,
  },
});

const bookmarkCountAction = PluginHeaderActionBlueprint.make({
  name: 'count',
  params: {
    loader: async () => <BookmarkCount />,
  },
});

export const bookmarksPlugin = createFrontendPlugin({
  pluginId: 'bookmarks',
  extensions: [bookmarksWrapper, guidesPage, bookmarksPage, bookmarkCountAction],
});
