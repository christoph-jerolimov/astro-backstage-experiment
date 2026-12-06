import {
  ApiBlueprint,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import orgPlugin from '@backstage/plugin-org/alpha';
import { permissionApiRef } from '@backstage/plugin-permission-react';
import type { JsonValue } from '@backstage/types';
import { useMemo, useState, useSyncExternalStore } from 'react';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { exampleIdSignInModule } from '../identity/exampleIdSignInModule';
import type { ResolverConfig } from '../identity/signIn';
import { portalEntities, portalTemplates } from '../portal/portalCatalog';
import { catalogWith, scaffolderWith } from '../scaffolder/inMemoryScaffolder';
import { PermissionBackend, type PermissionPolicy } from './PermissionBackend';
import {
  AllowAllPolicy,
  OwnersChangePolicy,
  OwnersReadPolicy,
  TeamCreatesPolicy,
} from './policies';

const choices: { label: string; description: string; policy: PermissionPolicy }[] = [
  {
    label: 'Everything allowed',
    description:
      'The policy of a new app. Everybody sees everything, and may unregister the components of other teams.',
    policy: new AllowAllPolicy(),
  },
  {
    label: 'Owners change',
    description: 'Everybody sees everything. Only the owners of an entity may unregister it.',
    policy: new OwnersChangePolicy(),
  },
  {
    label: 'Owners see',
    description:
      'Teams, systems and templates are for everybody. Components, APIs and resources are only there for their owners.',
    policy: new OwnersReadPolicy(),
  },
  {
    label: 'One team creates',
    description:
      'Only the members of Team Backend may run a template or register a component. Ada is not one of them.',
    policy: new TeamCreatesPolicy(),
  },
];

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
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
  { 'sub-page:scaffolder/actions': false },
  { 'sub-page:scaffolder/editor': false },
  { 'sub-page:scaffolder/templating-extensions': false },
  { 'sub-page:scaffolder/templates': { config: { enableBackstageUi: true } } },
];

/** Replaces the permission API of the app, which asks the permission backend over HTTP. */
const permissionModule = (backend: PermissionBackend) =>
  createFrontendModule({
    pluginId: 'app',
    extensions: [
      ApiBlueprint.make({
        name: 'permission',
        params: (defineParams) =>
          defineParams({
            api: permissionApiRef,
            deps: {},
            factory: () => backend.permissionApi,
          }),
      }),
    ],
  });

const results = {
  allow: 'allowed',
  deny: 'denied',
  conditional: 'allowed with a condition',
};

/**
 * An app with a sign-in page, a catalog and templates. The choices above it are policies of
 * the permission backend, the panel below it lists what the policy decided for the user.
 */
export default function PermissionsIntroApp() {
  const [selected, setSelected] = useState(0);
  const [user, setUser] = useState<string>();
  // A sign-out starts the app again, as a real app loads its start page again.
  const [run, setRun] = useState(0);

  const { backend, features } = useMemo(() => {
    const permissionBackend = new PermissionBackend(choices[selected].policy, portalEntities);
    const all: FrontendFeature[] = [
      ...catalogWith(permissionBackend.catalogApi),
      ...scaffolderWith(portalTemplates),
      orgPlugin,
      permissionModule(permissionBackend),
      exampleIdSignInModule({
        entities: portalEntities,
        resolvers,
        onSession: (session) => {
          permissionBackend.signIn(session.identity);
          setUser(session.identity.userEntityRef);
        },
        onSignOut: () => {},
      }),
    ];
    return { backend: permissionBackend, features: all };
    // `run` is here for a new backend with every start of the app: it has the decisions of
    // one session.
  }, [selected, run]);

  const decided = useSyncExternalStore(backend.subscribe, backend.getDecided);

  const restart = () => {
    setUser(undefined);
    setRun((earlier) => earlier + 1);
  };

  return (
    <div>
      <ConfigChoices
        label="Policy of the permission backend"
        choices={choices}
        selected={selected}
        onSelect={(index) => {
          setSelected(index);
          restart();
        }}
      />
      <EmbeddedBackstageApp
        key={`${selected}-${run}`}
        title="Portal with permissions"
        features={features}
        extensions={extensions}
        initialPath="/catalog"
      />
      <div
        id="decisions"
        className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
      >
        <p className="font-medium">What the policy decided</p>
        {user ? (
          <>
            <p className="mt-3">
              For <code>{user}</code>:
            </p>
            <ul aria-label="Decisions of the policy" className="mt-2 space-y-1">
              {decided.map((entry) => (
                <li key={`${entry.permission} ${entry.resourceRef}`}>
                  <code>{entry.permission}</code>
                  {entry.resourceRef && (
                    <>
                      {' '}
                      for <code>{entry.resourceRef}</code>
                    </>
                  )}
                  : {results[entry.result]}
                  {entry.conditions && `, when ${entry.conditions}`}
                </li>
              ))}
            </ul>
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
            Nobody is signed in, so nobody asked.
          </p>
        )}
      </div>
    </div>
  );
}
