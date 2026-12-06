import type { StorageApi, StorageValueSnapshot } from '@backstage/frontend-plugin-api';
import type { JsonValue, Observable } from '@backstage/types';

type Listener = (snapshot: StorageValueSnapshot<JsonValue>) => void;

/** One value of the storage, for a list of what the storage has. */
export interface StorageEntry {
  /** The buckets on the way to the value, with a slash between them. */
  bucket: string;
  key: string;
  value: JsonValue;
}

/** What a storage and all buckets below it share. */
interface Shared {
  values: Map<string, StorageEntry>;
  ofKey: Map<string, Set<Listener>>;
  ofAll: Set<() => void>;
  entries?: StorageEntry[];
}

/**
 * A storage API that keeps its values in memory. The storage of a Backstage app is the
 * `localStorage` of the browser, which all apps of a page share and which is still there on
 * the next visit. An app with this storage starts fresh every time.
 */
export class MemoryStorage implements StorageApi {
  constructor(
    private readonly bucket = '',
    private readonly shared: Shared = { values: new Map(), ofKey: new Map(), ofAll: new Set() },
  ) {}

  forBucket(name: string): MemoryStorage {
    return new MemoryStorage(this.bucket ? `${this.bucket}/${name}` : name, this.shared);
  }

  snapshot<T extends JsonValue>(key: string): StorageValueSnapshot<T> {
    const entry = this.shared.values.get(this.id(key));
    return entry
      ? { key, presence: 'present', value: entry.value as T }
      : { key, presence: 'absent' };
  }

  async set<T extends JsonValue>(key: string, data: T): Promise<void> {
    // A copy, as a storage that writes text would give back.
    const value = JSON.parse(JSON.stringify(data));
    this.shared.values.set(this.id(key), { bucket: this.bucket, key, value });
    this.changed(this.id(key));
  }

  async remove(key: string): Promise<void> {
    if (this.shared.values.delete(this.id(key))) {
      this.changed(this.id(key));
    }
  }

  observe$<T extends JsonValue>(key: string): Observable<StorageValueSnapshot<T>> {
    const id = this.id(key);
    const { ofKey } = this.shared;
    const observable: Observable<StorageValueSnapshot<T>> = {
      [Symbol.observable]() {
        return observable;
      },
      subscribe(observerOrNext?: unknown) {
        const next =
          typeof observerOrNext === 'function'
            ? (observerOrNext as Listener)
            : (snapshot: StorageValueSnapshot<JsonValue>) =>
                (observerOrNext as { next?: Listener } | undefined)?.next?.(snapshot);
        const listeners = ofKey.get(id) ?? new Set();
        ofKey.set(id, listeners);
        listeners.add(next);
        let closed = false;
        return {
          unsubscribe() {
            closed = true;
            listeners.delete(next);
          },
          get closed() {
            return closed;
          },
        };
      },
    };
    return observable;
  }

  /** All values, of all buckets. The list is the same one until a value changes. */
  getEntries = (): StorageEntry[] => {
    this.shared.entries ??= [...this.shared.values.values()];
    return this.shared.entries;
  };

  /** Calls the listener after every change of a value, in any bucket. */
  subscribe = (listener: () => void): (() => void) => {
    this.shared.ofAll.add(listener);
    return () => this.shared.ofAll.delete(listener);
  };

  /** Removes all values, of all buckets. */
  clear() {
    const ids = [...this.shared.values.keys()];
    this.shared.values.clear();
    ids.forEach((id) => this.changed(id));
  }

  private id(key: string): string {
    return JSON.stringify([this.bucket, key]);
  }

  private changed(id: string) {
    this.shared.entries = undefined;
    const entry = this.shared.values.get(id);
    const key: string = JSON.parse(id)[1];
    const snapshot: StorageValueSnapshot<JsonValue> = entry
      ? { key, presence: 'present', value: entry.value }
      : { key, presence: 'absent' };
    this.shared.ofKey.get(id)?.forEach((listener) => listener(snapshot));
    this.shared.ofAll.forEach((listener) => listener());
  }
}
