import type {
  CatalogApi,
  GetEntitiesByRefsRequest,
  GetEntitiesRequest,
  GetEntityFacetsRequest,
  QueryEntitiesRequest,
} from '@backstage/catalog-client';

/** A call of a method of the catalog API, as data: the page shows it and runs it. */
export type CatalogQuery =
  | { method: 'getEntities'; request: GetEntitiesRequest }
  | { method: 'getEntityByRef'; request: string }
  | { method: 'getEntitiesByRefs'; request: GetEntitiesByRefsRequest }
  | { method: 'queryEntities'; request: QueryEntitiesRequest }
  | { method: 'getEntityFacets'; request: GetEntityFacetsRequest }
  | { method: 'getLocations'; request?: undefined };

export interface Example {
  title: string;
  query: CatalogQuery;
}

export const examples: Example[] = [
  {
    title: 'Components of a type',
    query: {
      method: 'getEntities',
      // All keys of a filter have to match. `fields` keeps the answer small.
      request: {
        filter: { kind: 'Component', 'spec.type': 'service' },
        fields: ['kind', 'metadata.name'],
      },
    },
  },
  {
    title: 'What a team owns',
    query: {
      method: 'getEntities',
      // A relation is a key as well: its type, with the ref of the other entity as the value.
      request: {
        filter: { 'relations.ownedBy': 'group:default/team-backend' },
        fields: ['metadata.name', 'spec.lifecycle'],
        order: { field: 'metadata.name', order: 'asc' },
      },
    },
  },
  {
    title: 'One entity',
    query: { method: 'getEntityByRef', request: 'component:default/shop-api' },
  },
  {
    title: 'Entities by their refs',
    query: {
      method: 'getEntitiesByRefs',
      // The answer has a place for every ref, in the same order. The second one is empty.
      request: {
        entityRefs: ['group:default/team-web', 'group:default/team-mobile'],
        fields: ['metadata.title'],
      },
    },
  },
  {
    title: 'A page of a sorted list',
    query: {
      method: 'queryEntities',
      request: {
        filter: { kind: 'Component' },
        orderFields: { field: 'metadata.name', order: 'asc' },
        limit: 2,
        fields: ['metadata.name'],
      },
    },
  },
  {
    title: 'A search for a text',
    query: {
      method: 'queryEntities',
      request: {
        fullTextFilter: { term: 'shop', fields: ['metadata.title'] },
        fields: ['metadata.title'],
      },
    },
  },
  {
    title: 'A query with operators',
    query: {
      method: 'queryEntities',
      request: {
        query: {
          $all: [
            { kind: 'component' },
            { 'spec.type': { $in: ['service', 'website'] } },
            { $not: { 'spec.lifecycle': 'production' } },
          ],
        },
        fields: ['metadata.name'],
      },
    },
  },
  {
    title: 'Counts of values',
    query: {
      method: 'getEntityFacets',
      request: { facets: ['kind', 'spec.type'] },
    },
  },
  {
    title: 'The locations',
    query: { method: 'getLocations' },
  },
];

export interface QueryResult {
  /** What the method returned, as JSON. */
  response?: string;
  /** The message of the error that the method threw. */
  error?: string;
  /** The query for the next page, if the answer is a page and has a next one. */
  next?: CatalogQuery;
}

function callCatalog(catalogApi: CatalogApi, query: CatalogQuery): Promise<unknown> {
  switch (query.method) {
    case 'getEntities':
      return catalogApi.getEntities(query.request);
    case 'getEntityByRef':
      return catalogApi.getEntityByRef(query.request);
    case 'getEntitiesByRefs':
      return catalogApi.getEntitiesByRefs(query.request);
    case 'queryEntities':
      return catalogApi.queryEntities(query.request);
    case 'getEntityFacets':
      return catalogApi.getEntityFacets(query.request);
    default:
      return catalogApi.getLocations();
  }
}

/** The cursor of the next page of an answer of `queryEntities`. */
function nextCursorOf(response: unknown): string | undefined {
  return (response as { pageInfo?: { nextCursor?: string } } | undefined)?.pageInfo?.nextCursor;
}

/** Runs a query. All methods of the catalog API return a promise. */
export async function runQuery(catalogApi: CatalogApi, query: CatalogQuery): Promise<QueryResult> {
  try {
    const response = await callCatalog(catalogApi, query);
    const cursor = nextCursorOf(response);
    return {
      // JSON has no `undefined`: an empty place of a list is `null` here.
      response: response === undefined ? 'undefined' : JSON.stringify(response, null, 2),
      // The cursor has the filter and the order of the first request. The request for the
      // next page only repeats what is not in it.
      next:
        cursor && query.method === 'queryEntities'
          ? {
              method: 'queryEntities',
              request: { cursor, limit: query.request.limit, fields: query.request.fields },
            }
          : undefined,
    };
  } catch (error) {
    return { error: String(error) };
  }
}

/** The query as the code that a plugin writes for it. */
export function formatQuery({ method, request }: CatalogQuery): string {
  const args = request === undefined ? '' : JSON.stringify(request);
  return `catalogApi.${method}(${args})`;
}
