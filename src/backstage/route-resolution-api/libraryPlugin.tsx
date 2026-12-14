import {
  coreApis,
  createExternalRouteRef,
  createFrontendPlugin,
  createRouteRef,
  createSubRouteRef,
  PageBlueprint,
  SubPageBlueprint,
  useApi,
  useAppLocation,
  useRouteRef,
} from '@backstage/frontend-plugin-api';
import { Box, Button, Flex, Link, Text, TextField } from '@backstage/ui';
import { RiBook2Line, RiQuestionLine, RiRouteLine } from '@remixicon/react';
import { useState, type FormEvent } from 'react';
import { matchPath, resolveRoute, type MatchRow, type NamedRoute } from './resolveRoutes';

const resolverRouteRef = createRouteRef();
const booksRouteRef = createRouteRef();
// An address below the books page. No extension has its path.
const bookRouteRef = createSubRouteRef({ parent: booksRouteRef, path: '/:bookId' });
const shelfRouteRef = createRouteRef({ params: ['shelfId'] });
const shelfBooksRouteRef = createRouteRef();
// Routes of other plugins. The app binds them, or not.
const helpRouteRef = createExternalRouteRef();
const chatRouteRef = createExternalRouteRef();

const routes: NamedRoute[] = [
  { name: 'books', kind: 'Route', ref: booksRouteRef },
  { name: 'book', kind: 'Sub-route', ref: bookRouteRef, params: { bookId: 'dune' } },
  { name: 'shelf', kind: 'Route', ref: shelfRouteRef, params: { shelfId: 'scifi' } },
  // A sub-page of the shelf. Its path needs the shelf, which is in the path of the source.
  { name: 'shelfBooks', kind: 'Route', ref: shelfBooksRouteRef, sourcePath: '/shelves/scifi' },
  { name: 'help', kind: 'External route', ref: helpRouteRef },
  { name: 'chat', kind: 'External route', ref: chatRouteRef },
];

function ResolverPage() {
  const routeResolutionApi = useApi(coreApis.routeResolution);
  const [pathname, setPathname] = useState('/shelves/scifi/books');
  const [matches, setMatches] = useState<MatchRow[]>();

  const match = (event: FormEvent) => {
    event.preventDefault();
    setMatches(matchPath(routeResolutionApi, pathname));
  };

  return (
    <Box p="4">
      <Flex direction="column" gap="4">
        <Flex direction="column" gap="1" role="list" aria-label="Routes">
          {routes.map((route) => {
            const { path, error } = resolveRoute(routeResolutionApi, route);
            return (
              <Text key={route.name} as="p" role="listitem">
                {route.name}
                {route.sourcePath && ` from ${route.sourcePath}`} ({route.kind}):{' '}
                {path && <Link href={path}>{path}</Link>}
                {error && <Text color="danger">{error}</Text>}
                {!path && !error && 'undefined, no extension of the app has this route'}
              </Text>
            );
          })}
        </Flex>
        <form onSubmit={match}>
          <Flex gap="3" align="end">
            <TextField label="Path" size="small" value={pathname} onChange={setPathname} />
            <Button type="submit" size="small" variant="primary">
              Match
            </Button>
          </Flex>
        </form>
        {matches?.length === 0 && (
          <Text as="p" role="status">
            No extension has this path.
          </Text>
        )}
        <Flex direction="column" gap="1" role="list" aria-label="Matches">
          {matches?.map((row) => (
            <Text key={row.extension} as="p" role="listitem">
              <code>{row.extension}</code> at <code>{row.basePath}</code>, pattern{' '}
              <code>{row.routePattern}</code>
              {row.params && `, ${row.params}`}
            </Text>
          ))}
        </Flex>
      </Flex>
    </Box>
  );
}

/** Shows the path of the app. An embedded app has no address bar. */
function Where() {
  const { pathname } = useAppLocation();
  return (
    <Text as="p" color="secondary" role="status">
      The app is at <code>{pathname}</code>.
    </Text>
  );
}

function BooksPage() {
  // The usual way: the hook asks the route resolution API, with the location of the app as
  // the source path.
  const bookLink = useRouteRef(bookRouteRef);
  const shelfLink = useRouteRef(shelfRouteRef);
  return (
    <Box p="4">
      <Flex direction="column" gap="2" align="start">
        <Link href={bookLink?.({ bookId: 'dune' }) ?? '/'}>Dune</Link>
        <Link href={bookLink?.({ bookId: 'emma' }) ?? '/'}>Emma</Link>
        <Link href={shelfLink?.({ shelfId: 'scifi' }) ?? '/'}>The shelf with science fiction</Link>
        <Where />
      </Flex>
    </Box>
  );
}

function ShelfTab({ children }: { children: string }) {
  return (
    <Box p="4">
      <Flex direction="column" gap="2">
        <Text as="p">{children}</Text>
        <Where />
      </Flex>
    </Box>
  );
}

const resolverPage = PageBlueprint.make({
  params: {
    path: '/',
    title: 'Routes',
    icon: <RiRouteLine />,
    routeRef: resolverRouteRef,
    loader: async () => <ResolverPage />,
  },
});

/** A page with a loader: it gets `/books` and all paths below it. */
const booksPage = PageBlueprint.make({
  name: 'books',
  params: {
    path: '/books',
    title: 'Books',
    icon: <RiBook2Line />,
    routeRef: booksRouteRef,
    loader: async () => <BooksPage />,
  },
});

/** A page with a parameter and without a loader: its sub-pages are the tabs. */
const shelfPage = PageBlueprint.make({
  name: 'shelf',
  params: { path: '/shelves/:shelfId', title: 'Shelf', routeRef: shelfRouteRef },
});

const shelfBooksSubPage = SubPageBlueprint.make({
  name: 'shelf-books',
  attachTo: { id: 'page:library/shelf', input: 'pages' },
  params: {
    path: 'books',
    title: 'Books',
    routeRef: shelfBooksRouteRef,
    loader: async () => <ShelfTab>Dune, Solaris</ShelfTab>,
  },
});

const shelfAboutSubPage = SubPageBlueprint.make({
  name: 'shelf-about',
  attachTo: { id: 'page:library/shelf', input: 'pages' },
  params: {
    path: 'about',
    title: 'About',
    loader: async () => <ShelfTab>Second floor, next to the window.</ShelfTab>,
  },
});

export const libraryPlugin = createFrontendPlugin({
  pluginId: 'library',
  routes: { root: resolverRouteRef, books: booksRouteRef, shelf: shelfRouteRef },
  externalRoutes: { help: helpRouteRef, chat: chatRouteRef },
  extensions: [resolverPage, booksPage, shelfPage, shelfBooksSubPage, shelfAboutSubPage],
});

const helpRootRouteRef = createRouteRef();

/** Another plugin. The library plugin doesn't import it, the app binds its route. */
export const helpPlugin = createFrontendPlugin({
  pluginId: 'help',
  routes: { root: helpRootRouteRef },
  extensions: [
    PageBlueprint.make({
      params: {
        path: '/help',
        title: 'Help',
        icon: <RiQuestionLine />,
        routeRef: helpRootRouteRef,
        loader: async () => (
          <Box p="4">
            <Text as="p">Ask at the desk.</Text>
          </Box>
        ),
      },
    }),
  ],
});
