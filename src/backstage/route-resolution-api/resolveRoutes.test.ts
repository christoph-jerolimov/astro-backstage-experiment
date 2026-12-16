import {
  createExternalRouteRef,
  createRouteRef,
  createSubRouteRef,
  type AppNode,
  type RouteResolutionApi,
  type RouteResolutionMatch,
} from '@backstage/frontend-plugin-api';
import { describe, expect, it } from 'vitest';
import { matchPath, resolveRoute } from './resolveRoutes';

const booksRouteRef = createRouteRef();
const bookRouteRef = createSubRouteRef({ parent: booksRouteRef, path: '/:bookId' });
const tabRouteRef = createRouteRef();
const chatRouteRef = createExternalRouteRef();

const node = (id: string) => ({ spec: { id } }) as AppNode;

const matches: RouteResolutionMatch[] = [
  {
    node: node('page:library/shelf'),
    basePath: '/shelves/scifi',
    routePattern: '/shelves/:shelfId',
    params: { shelfId: 'scifi' },
    contributesPath: true,
  },
  {
    node: node('sub-page:library/shelf-books'),
    basePath: '/shelves/scifi/books',
    routePattern: '/shelves/:shelfId/books',
    params: { shelfId: 'scifi', tab: 'books' },
    contributesPath: true,
  },
];

/** An API with two routes, the second one only from a path below `/shelves`. */
const api = {
  resolve(ref: unknown, options?: { sourcePath?: string }) {
    if (ref === bookRouteRef) {
      return (params: { bookId: string }) => `/books/${params.bookId}`;
    }
    if (ref === tabRouteRef) {
      if (!options?.sourcePath) throw new Error('Cannot route to the tab');
      return () => `${options.sourcePath}/books`;
    }
    return undefined;
  },
  resolvePath: ({ pathname }: { pathname: string }) => ({
    matches: pathname.startsWith('/shelves/') ? matches : [],
  }),
} as RouteResolutionApi;

describe('resolveRoute', () => {
  it('makes the path of a route from its parameters and the source path', () => {
    expect(
      resolveRoute(api, {
        name: 'book',
        kind: 'Sub-route',
        ref: bookRouteRef,
        params: { bookId: 'dune' },
      }),
    ).toEqual({ path: '/books/dune' });
    expect(
      resolveRoute(api, {
        name: 'tab',
        kind: 'Route',
        ref: tabRouteRef,
        sourcePath: '/shelves/scifi',
      }),
    ).toEqual({ path: '/shelves/scifi/books' });
  });

  it('has no path for a route that is not part of the app, and reports an error', () => {
    expect(resolveRoute(api, { name: 'chat', kind: 'External route', ref: chatRouteRef })).toEqual({
      path: undefined,
    });
    expect(resolveRoute(api, { name: 'tab', kind: 'Route', ref: tabRouteRef })).toEqual({
      error: 'Error: Cannot route to the tab',
    });
  });
});

describe('matchPath', () => {
  it('lists the extensions of a path with their parameters', () => {
    expect(matchPath(api, '/shelves/scifi/books')).toEqual([
      {
        extension: 'page:library/shelf',
        basePath: '/shelves/scifi',
        routePattern: '/shelves/:shelfId',
        params: 'shelfId=scifi',
      },
      {
        extension: 'sub-page:library/shelf-books',
        basePath: '/shelves/scifi/books',
        routePattern: '/shelves/:shelfId/books',
        params: 'shelfId=scifi, tab=books',
      },
    ]);
    expect(matchPath(api, '/nowhere')).toEqual([]);
  });
});
