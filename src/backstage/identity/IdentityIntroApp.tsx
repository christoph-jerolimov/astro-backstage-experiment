import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import orgPlugin from '@backstage/plugin-org/alpha';
import type { JsonObject, JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { portalEntities } from '../portal/portalCatalog';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { exampleIdSignInModule } from './exampleIdSignInModule';
import type { ResolverConfig, Session } from './signIn';

const entities = portalEntities.filter((entity) => entity.kind !== 'Template');

const choices: { label: string; description: string; resolvers: ResolverConfig[] }[] = [
  {
    label: 'By e-mail',
    description:
      'The address of the account must be the address of a user in the catalog. Linus has another address there.',
    resolvers: [{ resolver: 'emailMatchingUserEntityProfileEmail' }],
  },
  {
    label: 'By name',
    description:
      'The part of the address before the @ must be the name of a user. Linus gets in. So does the stranger, as Grace.',
    resolvers: [{ resolver: 'emailLocalPartMatchingUserEntityName' }],
  },
  {
    label: 'By name, two domains',
    description:
      'As before, but only for addresses of the company and of its contractor. The stranger stays out.',
    resolvers: [
      {
        resolver: 'emailLocalPartMatchingUserEntityName',
        allowedDomains: ['example.com', 'contractor.example'],
      },
    ],
  },
  {
    label: 'Everyone',
    description:
      'A person without a user in the catalog gets in too. Such a person is in no team, and owns nothing.',
    resolvers: [
      {
        resolver: 'emailMatchingUserEntityProfileEmail',
        dangerouslyAllowSignInWithoutUserInCatalog: true,
      },
    ],
  },
];

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  // The other apps of this blog turn the sign-in page off, this one turns it on again.
  { 'sign-in-page:app': true },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
];

/** The config of the auth backend for the provider, as it is in an `app-config.yaml`. */
const configOf = (resolvers: ResolverConfig[]): JsonObject => ({
  auth: {
    providers: {
      exampleId: {
        development: { signIn: { resolvers: resolvers as unknown as JsonObject[] } },
      },
    },
  },
});

/**
 * An app with a sign-in page. The choices above it are the sign-in resolvers of the auth
 * backend, the panel below it shows who the app thinks you are.
 */
export default function IdentityIntroApp() {
  const [selected, setSelected] = useState(0);
  const [session, setSession] = useState<Session>();
  // A sign-out starts the app again, as a real app loads its start page again.
  const [run, setRun] = useState(0);
  const { resolvers } = choices[selected];

  const features = useMemo<FrontendFeature[]>(
    () => [
      ...catalogWith(new BrowserCatalogClient({ entities })),
      orgPlugin,
      exampleIdSignInModule({
        entities,
        resolvers,
        onSession: setSession,
        onSignOut: () => {
          setSession(undefined);
          setRun((earlier) => earlier + 1);
        },
      }),
    ],
    [resolvers],
  );

  const restart = () => {
    setSession(undefined);
    setRun((earlier) => earlier + 1);
  };

  return (
    <div>
      <ConfigChoices
        label="Sign-in resolvers of the auth backend"
        choices={choices}
        selected={selected}
        onSelect={(index) => {
          setSelected(index);
          restart();
        }}
        config={configOf(resolvers)}
      />
      <EmbeddedBackstageApp
        key={`${selected}-${run}`}
        title="Sign-in app with a catalog"
        features={features}
        extensions={extensions}
        initialPath="/catalog"
      />
      <div
        id="session"
        className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
      >
        <p className="font-medium">Who the app thinks you are</p>
        {session ? (
          <>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt>The provider says</dt>
              <dd>
                {session.profile.displayName}, {session.profile.email}
              </dd>
              <dt>The user in Backstage</dt>
              <dd>
                <code>{session.identity.userEntityRef}</code>
                {session.inCatalog ? '' : ', and the catalog has no such user'}
              </dd>
              <dt>Owns what these own</dt>
              <dd>
                <code>{session.identity.ownershipEntityRefs.join(', ')}</code>
              </dd>
              <dt>Found by</dt>
              <dd>
                <code>{session.resolver}</code>
              </dd>
            </dl>
            <button
              type="button"
              className="mt-3 rounded-full bg-slate-100 px-3 py-1 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              onClick={restart}
            >
              Sign out
            </button>
          </>
        ) : (
          <p role="status" className="mt-3 text-slate-600 dark:text-slate-300">
            Nobody is signed in.
          </p>
        )}
      </div>
    </div>
  );
}
