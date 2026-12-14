import type { Entity } from '@backstage/catalog-model';
import type { UnprocessedEntity } from '@backstage/plugin-catalog-unprocessed-entities';
import type { UnprocessedRecords } from './InMemoryUnprocessedEntitiesApi';

function component(name: string, metadata: object = {}, owner?: string): Entity {
  return {
    apiVersion: 'backstage.io/v1alpha1',
    kind: 'Component',
    metadata: { name, namespace: 'default', ...metadata },
    spec: { type: 'service', lifecycle: 'production', ...(owner && { owner }) },
  };
}

/** A row of the table `refresh_state`. The times are fixed, the app has no clock. */
function record(id: string, entity: Entity, errors?: [name: string, message: string][]) {
  const result: UnprocessedEntity = {
    entity_id: id,
    entity_ref: `component:default/${entity.metadata.name}`,
    unprocessed_entity: entity,
    location_key: `url:https://git.example.com/shop/${entity.metadata.name}/blob/main/catalog-info.yaml`,
    last_discovery_at: '2026-12-01T08:00:00.000Z',
    next_update_at: '2026-12-01T08:30:00.000Z',
    errors: errors?.map(([name, message]) => ({
      name,
      message,
      cause: { name, message, stack: `${name}: ${message}` },
    })),
  };
  return result;
}

/** What the catalog of the app could not process: two entities failed, two wait. */
export function createRecords(): UnprocessedRecords {
  return {
    failed: [
      record('5d1f0c1e', component('shop-search', { tags: ['Web Shop', 'search'] }, 'team-web'), [
        [
          'InputError',
          'Policy check failed for component:default/shop-search; caused by Error: "tags.0" is not valid; expected a string that is sequences of [a-z0-9+#] separated by [-], at most 63 characters in total but found "Web Shop".',
        ],
      ]),
      record('8a2b7e40', component('newsletter'), [
        [
          'InputError',
          "Processor BuiltinKindsEntityProcessor threw an error while validating the entity component:default/newsletter; caused by TypeError: /spec must have required property 'owner'",
        ],
      ]),
    ],
    pending: [
      record('c3e9a1d2', component('recommendations', {}, 'team-backend')),
      record('f47b6c8a', component('gift-cards', {}, 'team-web')),
    ],
  };
}
