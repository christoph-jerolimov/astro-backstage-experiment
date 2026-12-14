import { describe, expect, it } from 'vitest';
import { errorMessagesOf, InMemoryUnprocessedEntitiesApi } from './InMemoryUnprocessedEntitiesApi';
import { createRecords } from './unprocessedRecords';

describe('InMemoryUnprocessedEntitiesApi', () => {
  it('answers the failed and the pending entities apart', async () => {
    const api = new InMemoryUnprocessedEntitiesApi(createRecords());
    const refs = async (list: 'failed' | 'pending') =>
      (await api[list]()).entities.map((record) => record.entity_ref);

    expect(await refs('failed')).toEqual([
      'component:default/shop-search',
      'component:default/newsletter',
    ]);
    expect(await refs('pending')).toEqual([
      'component:default/recommendations',
      'component:default/gift-cards',
    ]);
  });

  it('deletes a record by its ID, and ignores an ID that it does not have', async () => {
    const api = new InMemoryUnprocessedEntitiesApi(createRecords());
    const [first, second] = (await api.failed()).entities;

    await api.delete(first.entity_id);
    await api.delete(first.entity_ref);
    await api.delete('unknown');

    expect((await api.failed()).entities).toEqual([second]);
    expect((await api.pending()).entities).toHaveLength(2);
  });

  it('keeps the records of two instances apart', async () => {
    const one = new InMemoryUnprocessedEntitiesApi(createRecords());
    const other = new InMemoryUnprocessedEntitiesApi(createRecords());
    await one.delete('5d1f0c1e');
    expect((await other.failed()).entities).toHaveLength(2);
  });
});

describe('errorMessagesOf', () => {
  it('has a message for every error of a failed record, and none for a pending one', () => {
    const { failed, pending } = createRecords();
    expect(errorMessagesOf(failed[1])).toEqual([
      "InputError: Processor BuiltinKindsEntityProcessor threw an error while validating the entity component:default/newsletter; caused by TypeError: /spec must have required property 'owner'",
    ]);
    expect(errorMessagesOf(pending[0])).toEqual([]);
  });
});
