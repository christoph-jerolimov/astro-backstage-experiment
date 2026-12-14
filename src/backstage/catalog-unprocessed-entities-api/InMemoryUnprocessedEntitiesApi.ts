import type {
  CatalogUnprocessedEntitiesApi,
  UnprocessedEntity,
} from '@backstage/plugin-catalog-unprocessed-entities';

export interface UnprocessedRecords {
  /** The entities whose last processing ended with errors. */
  failed: UnprocessedEntity[];
  /** The entities that wait for their first processing. */
  pending: UnprocessedEntity[];
}

/**
 * The catalog unprocessed entities API, for records in the browser. The client of the plugin
 * asks the catalog backend, which reads the records from its table `refresh_state`.
 */
export class InMemoryUnprocessedEntitiesApi implements CatalogUnprocessedEntitiesApi {
  #records: UnprocessedRecords;

  constructor(records: UnprocessedRecords) {
    this.#records = records;
  }

  async failed() {
    return { entities: this.#records.failed };
  }

  async pending() {
    return { entities: this.#records.pending };
  }

  /** Takes the ID of a record, not the ref of the entity. */
  async delete(entityId: string) {
    const others = (record: UnprocessedEntity) => record.entity_id !== entityId;
    this.#records = {
      failed: this.#records.failed.filter(others),
      pending: this.#records.pending.filter(others),
    };
  }
}

/** The messages of the errors of a record. A record that did not fail has none. */
export function errorMessagesOf(record: UnprocessedEntity): string[] {
  return (record.errors ?? []).map((error) => `${error.name}: ${error.message}`);
}
