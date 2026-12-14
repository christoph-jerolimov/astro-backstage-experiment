import type {
  ExternalRouteRef,
  RouteRef,
  RouteResolutionApi,
  SubRouteRef,
} from '@backstage/frontend-plugin-api';

type Params = { [name: string]: string };

/** A route ref with a name for the page, and what the API needs to make a path of it. */
export interface NamedRoute {
  name: string;
  kind: 'Route' | 'Sub-route' | 'External route';
  ref: RouteRef<Params | undefined> | SubRouteRef<Params | undefined> | ExternalRouteRef;
  /** The parameters of the route, for a route that has some. */
  params?: Params;
  /** The path of the page with the link. A route below a page with parameters needs it. */
  sourcePath?: string;
}

export interface ResolvedRoute {
  /** The path of the route. A route that is not part of the app has none. */
  path?: string;
  /** The message of the error that the API threw. */
  error?: string;
}

/** Asks the route resolution API for the path of a route. */
export function resolveRoute(api: RouteResolutionApi, route: NamedRoute): ResolvedRoute {
  try {
    // The API returns a function, or `undefined` for a route that no extension of the app has.
    const routeFunc = api.resolve<Params | undefined>(route.ref as RouteRef<Params | undefined>, {
      sourcePath: route.sourcePath,
    });
    // The function makes the path from the parameters, it can be called many times.
    return { path: (routeFunc as ((params?: Params) => string) | undefined)?.(route.params) };
  } catch (error) {
    return { error: String(error) };
  }
}

export interface MatchRow {
  extension: string;
  basePath: string;
  routePattern: string;
  /** The parameters as text, like `shelfId=scifi`. */
  params: string;
}

/** Asks the API for the extensions that render a path, from the outermost to the innermost. */
export function matchPath(api: RouteResolutionApi, pathname: string): MatchRow[] {
  return api.resolvePath({ pathname }).matches.map((match) => ({
    extension: match.node.spec.id,
    basePath: match.basePath,
    routePattern: match.routePattern,
    params: Object.entries(match.params)
      .map(([name, value]) => `${name}=${value}`)
      .join(', '),
  }));
}
