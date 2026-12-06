import type { JsonValue } from '@backstage/types';
import userSettingsPlugin from '@backstage/plugin-user-settings/alpha';
import { useEffect, useState } from 'react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import { blogThemeSyncModule } from '../embedded/blogThemeSyncModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { portalEntities } from '../portal/portalCatalog';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { releasesPlugin } from './releasesPlugin';

const entities = portalEntities.filter((entity) => entity.kind !== 'Template');

// The settings show the profile of the user, and ask the catalog for it.
const features = [
  ...catalogWith(new BrowserCatalogClient({ entities })),
  releasesPlugin,
  userSettingsPlugin,
  // The settings have a choice for the theme. The blog follows it.
  blogThemeSyncModule,
];

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
];

/** Backstage keeps the flags that are on under this key, in the local storage. */
const STORAGE_KEY = 'featureFlags';
const flagsOfThisPost = ['release-details', 'release-calendar'];

function readStorage(): string {
  return window.localStorage.getItem(STORAGE_KEY) ?? '';
}

/** Removes the flags of this post. Other posts of the blog have flags in the same place. */
function forgetFlags() {
  try {
    const stored = JSON.parse(readStorage() || '{}');
    for (const name of flagsOfThisPost) delete stored[name];
    if (Object.keys(stored).length) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
  }
}

/**
 * A portal with the settings of the user and a plugin with two feature flags. The panel
 * below the app shows where the flags are stored, and has the two things that a user does
 * outside of the portal: a reload of the page, and a visit with another browser.
 */
export default function FlagsIntroApp() {
  const [run, setRun] = useState(0);
  const [stored, setStored] = useState('');

  // The local storage has no event for changes of the same page. A look twice a second
  // is enough for this panel.
  useEffect(() => {
    setStored(readStorage());
    const timer = window.setInterval(() => setStored(readStorage()), 500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div>
      <EmbeddedBackstageApp
        key={run}
        title="Portal with feature flags"
        features={features}
        extensions={extensions}
        initialPath="/releases"
      />
      <div
        id="flags-storage"
        className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
      >
        <p className="font-medium">The local storage of this browser</p>
        <p className="mt-3">
          <code>featureFlags</code> ={' '}
          <code role="status" aria-label="Stored feature flags">
            {stored || 'nothing'}
          </code>
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRun((earlier) => earlier + 1)}
            className="rounded-md bg-indigo-600 px-3 py-1.5 font-medium text-white hover:bg-indigo-500"
          >
            Reload the portal
          </button>
          <button
            type="button"
            onClick={() => {
              forgetFlags();
              setStored(readStorage());
              setRun((earlier) => earlier + 1);
            }}
            className="rounded-md bg-slate-100 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Open the portal in another browser
          </button>
        </div>
      </div>
    </div>
  );
}
