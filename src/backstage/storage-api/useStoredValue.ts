import type { StorageApi, StorageValueSnapshot } from '@backstage/frontend-plugin-api';
import type { JsonValue } from '@backstage/types';
import { useEffect, useState } from 'react';

/**
 * The value of a key of a bucket, now and after every change. The snapshot says with
 * `presence` if the key has a value.
 */
export function useStoredValue<T extends JsonValue>(
  bucket: StorageApi,
  key: string,
): StorageValueSnapshot<T> {
  // What the storage knows right now, without waiting.
  const [snapshot, setSnapshot] = useState(() => bucket.snapshot<T>(key));

  useEffect(() => {
    // The observable has no value for a new subscriber. It reports the changes after this
    // point, by any component of the app.
    const subscription = bucket.observe$<T>(key).subscribe(setSnapshot);
    // A change between the first render and the effect is not lost.
    setSnapshot(bucket.snapshot<T>(key));
    return () => subscription.unsubscribe();
  }, [bucket, key]);

  return snapshot;
}
