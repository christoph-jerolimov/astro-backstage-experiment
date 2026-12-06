import type { JsonValue } from '@backstage/types';
import { useSyncExternalStore } from 'react';
import type { MemoryStorage, StorageEntry } from '../embedded/MemoryStorage';

/** What the keys of the home page and its widgets are for. */
function describe({ bucket, key }: StorageEntry): string {
  if (bucket === 'home.customHomepage') return 'The layout of the home page';
  if (bucket === 'starredEntities') return 'The starred entities';
  if (key.startsWith('@backstage/plugin-home:visits')) return 'The visited pages';
  return 'A value of another plugin';
}

/** The home page stores its layout as text with JSON in it. The panel shows the JSON. */
function readable(value: JsonValue): JsonValue {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

/**
 * What the storage of an app has, below the app. This is a part of the blog and not of the
 * Backstage app: it uses the styles of the blog.
 */
export default function StoragePanel({ storage }: { storage: MemoryStorage }) {
  const entries = useSyncExternalStore(storage.subscribe, storage.getEntries);

  return (
    <div className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
      <div className="flex items-center justify-between gap-4">
        <p id="user-storage" className="font-medium">
          The storage of this user: {entries.length} {entries.length === 1 ? 'value' : 'values'}
        </p>
        <button
          type="button"
          onClick={() => storage.clear()}
          disabled={entries.length === 0}
          className="rounded-full bg-slate-100 px-3 py-1 text-slate-700 hover:bg-slate-200 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Empty the storage
        </button>
      </div>
      {entries.length === 0 ? (
        <p className="mt-3 text-slate-600 dark:text-slate-300">
          Nothing yet. The home page is the one of the config.
        </p>
      ) : (
        <ul aria-labelledby="user-storage" className="mt-3 space-y-2">
          {entries.map((entry) => (
            <li key={`${entry.bucket}/${entry.key}`}>
              <details>
                <summary className="cursor-pointer">
                  {describe(entry)}{' '}
                  <code className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {entry.bucket ? `${entry.bucket}/${entry.key}` : entry.key}
                  </code>
                </summary>
                <pre className="mt-2 max-h-64 overflow-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200">
                  {JSON.stringify(readable(entry.value), null, 2)}
                </pre>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
