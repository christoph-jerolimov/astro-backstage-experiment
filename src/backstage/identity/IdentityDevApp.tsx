import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import orgPlugin from '@backstage/plugin-org/alpha';
import type { JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { portalEntities } from '../portal/portalCatalog';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { backendFetchModule } from './backendFetchModule';
import { exampleIdSignInModule } from './exampleIdSignInModule';
import { createFakeBackend, readToken, tokenFor, type SeenRequest } from './fakeBackend';
import myWorkPlugin from './myWorkPlugin';
import type { ResolverConfig } from './signIn';

const entities = portalEntities.filter((entity) => entity.kind !== 'Template');

/** The sign-in resolver of this app: by name, for the addresses of two domains. */
const resolvers: ResolverConfig[] = [
  {
    resolver: 'emailLocalPartMatchingUserEntityName',
    allowedDomains: ['example.com', 'contractor.example'],
  },
];

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  { 'sign-in-page:app': true },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
];

/** The token is long. Its start and its end are enough to see that it is there. */
const shortened = (authorization: string) =>
  authorization.length > 40
    ? `${authorization.slice(0, 24)}…${authorization.slice(-8)}`
    : authorization;

/**
 * An app with a sign-in page and the "My work" plugin. The plugin asks the identity API who
 * the user is, and it calls its backend. The panel below the app shows what arrived there.
 */
export default function IdentityDevApp() {
  const [withToken, setWithToken] = useState(true);
  const [requests, setRequests] = useState<SeenRequest[]>([]);
  // A sign-out starts the app again, as a real app loads its start page again.
  const [run, setRun] = useState(0);

  const features = useMemo<FrontendFeature[]>(
    () => [
      ...catalogWith(new BrowserCatalogClient({ entities })),
      orgPlugin,
      myWorkPlugin,
      exampleIdSignInModule({
        entities,
        resolvers,
        tokenFor,
        onSession: () => {},
        onSignOut: () => {
          setRequests([]);
          setRun((earlier) => earlier + 1);
        },
      }),
      backendFetchModule({
        backend: createFakeBackend((request) => setRequests((earlier) => [...earlier, request])),
        withToken,
      }),
    ],
    [withToken],
  );

  return (
    <div>
      <EmbeddedBackstageApp
        key={`${withToken}-${run}`}
        title="My work app"
        features={features}
        extensions={extensions}
        initialPath="/my-work"
      />
      <div
        id="backend"
        className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
      >
        <p className="font-medium">What arrived at the backend of the plugin</p>
        {requests.length === 0 ? (
          <p role="status" className="mt-3 text-slate-600 dark:text-slate-300">
            No request arrived.
          </p>
        ) : (
          <ol aria-label="Requests at the backend" className="mt-3 space-y-3">
            {requests.map((request, index) => {
              const user = request.authorization
                ? readToken(request.authorization.slice('Bearer '.length))
                : undefined;
              return (
                <li key={index}>
                  <code>
                    {request.method} {request.path}
                  </code>{' '}
                  got the status {request.status}
                  <br />
                  {request.authorization ? (
                    <>
                      <code>Authorization: {shortened(request.authorization)}</code>
                      <br />
                      The token is of <code>{user?.userEntityRef ?? 'nobody'}</code>
                    </>
                  ) : (
                    'It had no Authorization header, the backend does not know who asks.'
                  )}
                </li>
              );
            })}
          </ol>
        )}
        <label className="mt-4 flex items-center gap-2">
          <input
            type="checkbox"
            checked={withToken}
            onChange={(event) => {
              setWithToken(event.target.checked);
              setRequests([]);
            }}
          />
          The fetch API adds the token of the user
        </label>
        <p className="mt-1 text-slate-600 dark:text-slate-300">
          A change starts the app again, with the sign-in page.
        </p>
      </div>
    </div>
  );
}
