import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { apiEntities } from './apiCatalog';

const find = (kind: string, name: string) =>
  apiEntities.find((entity) => entity.kind === kind && entity.metadata.name === name)!;

const relations = (kind: string, name: string, type: string) =>
  (find(kind, name).relations ?? [])
    .filter((relation) => relation.type === type)
    .map((relation) => relation.targetRef)
    .sort();

describe('the catalog of the API docs post', () => {
  it('has two APIs with a type and a definition', () => {
    const apis = apiEntities.filter((entity) => entity.kind === 'API');

    expect(apis.map((api) => [api.metadata.name, api.spec?.type])).toEqual([
      ['orders-api', 'openapi'],
      ['payments-api', 'grpc'],
    ]);
    for (const api of apis) {
      expect(typeof api.spec?.definition).toBe('string');
    }
  });

  it('has an OpenAPI definition that is a document with two paths', () => {
    const document = parse(String(find('API', 'orders-api').spec?.definition));

    expect(document.openapi).toBe('3.0.3');
    expect(Object.keys(document.paths)).toEqual(['/orders', '/orders/{id}']);
    expect(document.paths['/orders'].post.operationId).toBe('createOrder');
  });

  it('has the relations between the APIs and the components, in both directions', () => {
    expect(relations('Component', 'shop-api', 'providesApi')).toEqual(['api:default/orders-api']);
    expect(relations('Component', 'shop-api', 'consumesApi')).toEqual(['api:default/payments-api']);

    expect(relations('API', 'orders-api', 'apiProvidedBy')).toEqual(['component:default/shop-api']);
    expect(relations('API', 'orders-api', 'apiConsumedBy')).toEqual([
      'component:default/shop-frontend',
    ]);
    expect(relations('API', 'payments-api', 'apiProvidedBy')).toEqual([
      'component:default/payment-service',
    ]);
    expect(relations('API', 'payments-api', 'apiConsumedBy')).toEqual([
      'component:default/shop-api',
    ]);
  });

  it('has an owner for every API', () => {
    expect(relations('API', 'orders-api', 'ownedBy')).toEqual(['group:default/team-backend']);
    expect(relations('API', 'payments-api', 'ownedBy')).toEqual(['group:default/team-payments']);
  });
});
