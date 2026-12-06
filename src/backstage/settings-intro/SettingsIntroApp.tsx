import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import orgPlugin from '@backstage/plugin-org/alpha';
import userSettingsPlugin from '@backstage/plugin-user-settings/alpha';
import type { JsonObject, JsonValue } from '@backstage/types';
import { useEffect, useMemo, useState } from 'react';
import { THEME_STORAGE_KEY } from '../../theme';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import { blogThemeSyncModule } from '../embedded/blogThemeSyncModule';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { releasesPlugin } from '../flags-intro/releasesPlugin';
import { portalEntities } from '../portal/portalCatalog';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { fakeGithubAuthModule } from './fakeGithubAuth';
import { germanSettingsModule } from './germanSettings';
import { settingsSignInModule } from './settingsSignIn';

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  // The other apps of this blog turn the sign-in page off, this one turns it on again.
  { 'sign-in-page:app': true },
  // The languages that a person can choose. Without this the portal has only English.
  { 'api:app/app-language': { config: { availableLanguages: ['en', 'de'] } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
];

/** The settings page lists the auth providers that the config of the portal has. */
const config: JsonObject = {
  auth: { providers: { github: { development: {} } } },
};

/** The keys of the local storage where Backstage keeps the settings of this post. */
export const STORAGE_KEYS = [THEME_STORAGE_KEY, 'language'] as const;

function readStorage(): Record<string, string> {
  return Object.fromEntries(
    STORAGE_KEYS.map((key) => [key, window.localStorage.getItem(key) ?? 'nothing']),
  );
}

/** Another browser has none of the settings. The blog and the apps hear about the change. */
function forgetSettings() {
  for (const key of STORAGE_KEYS) {
    window.localStorage.removeItem(key);
    window.dispatchEvent(new StorageEvent('storage', { key }));
  }
}

/**
 * A portal with the settings page of Backstage, for a person who is signed in. The panel below
 * the app shows where the settings are stored, and opens the portal as another browser would.
 */
export default function SettingsIntroApp() {
  const [run, setRun] = useState(0);
  const [signedOut, setSignedOut] = useState(false);
  const [stored, setStored] = useState<Record<string, string>>({});

  // The local storage has no event for changes of the same page. A look twice a second
  // is enough for this panel.
  useEffect(() => {
    setStored(readStorage());
    const timer = window.setInterval(() => setStored(readStorage()), 500);
    return () => window.clearInterval(timer);
  }, []);

  const features = useMemo<FrontendFeature[]>(
    () => [
      ...catalogWith(new BrowserCatalogClient({ entities: portalEntities })),
      orgPlugin,
      releasesPlugin,
      userSettingsPlugin,
      germanSettingsModule,
      fakeGithubAuthModule,
      blogThemeSyncModule,
      settingsSignInModule({
        signedOut,
        onSignIn: () => setSignedOut(false),
        // A sign-out starts the app again, as a real app loads its start page again.
        onSignOut: () => setSignedOut(true),
      }),
    ],
    [signedOut],
  );

  return (
    <div>
      <EmbeddedBackstageApp
        key={`${run}-${signedOut}`}
        title="Portal with settings"
        features={features}
        extensions={extensions}
        config={config}
        initialPath="/settings"
      />
      <div
        id="settings-storage"
        className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
      >
        <p className="font-medium">The local storage of this browser</p>
        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-2 gap-y-1">
          {STORAGE_KEYS.map((key) => (
            <div key={key} className="contents">
              <dt>
                <code>{key}</code> =
              </dt>
              <dd>
                <code role="status" aria-label={`Stored ${key}`}>
                  {stored[key] ?? 'nothing'}
                </code>
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              forgetSettings();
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
