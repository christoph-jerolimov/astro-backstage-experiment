import { useSyncExternalStore } from 'react';
import type { MemoryStorage } from '../embedded/MemoryStorage';

/**
 * What the storage of the app has, below the app. This is a part of the blog and not of the
 * Backstage app: it uses the styles of the blog.
 */
export default function StoredValues({ storage }: { storage: MemoryStorage }) {
  const entries = useSyncExternalStore(storage.subscribe, storage.getEntries);

  return (
    <div className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
      <div className="flex items-center justify-between gap-4">
        <p id="stored-values" className="font-medium">
          The storage of the app: {entries.length} {entries.length === 1 ? 'value' : 'values'}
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
      <ul aria-labelledby="stored-values" className="mt-3 space-y-1 font-mono text-xs">
        {entries.map((entry) => (
          <li key={`${entry.bucket}/${entry.key}`}>
            {entry.bucket}/{entry.key} = {JSON.stringify(entry.value)}
          </li>
        ))}
      </ul>
    </div>
  );
}
