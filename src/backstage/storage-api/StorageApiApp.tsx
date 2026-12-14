import { useMemo } from 'react';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { MemoryStorage } from '../embedded/MemoryStorage';
import { memoryStorageModule } from './memoryStorageModule';
import { readerPlugin } from './readerPlugin';
import StoredValues from './StoredValues';

/** An app with a storage in memory, and below it what the storage has. */
export default function StorageApiApp() {
  const storage = useMemo(() => new MemoryStorage(), []);
  const features = useMemo(() => [readerPlugin, memoryStorageModule(storage)], [storage]);

  return (
    <div>
      <EmbeddedBackstageApp title="Storage API app" features={features} />
      <StoredValues storage={storage} />
    </div>
  );
}
