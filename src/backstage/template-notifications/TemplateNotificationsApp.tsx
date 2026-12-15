import { ApiBlueprint, createFrontendModule } from '@backstage/frontend-plugin-api';
import { notificationsApiRef } from '@backstage/plugin-notifications';
import notificationsPlugin from '@backstage/plugin-notifications/alpha';
import { signalApiRef } from '@backstage/plugin-signals-react';
import signalsPlugin from '@backstage/plugin-signals/alpha';
import type { JsonValue } from '@backstage/types';
import { useMemo, useState, useSyncExternalStore } from 'react';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { VIEWER } from '../notifications-intro/notificationsWorld';
import { catalogWith, scaffolderWith } from '../scaffolder/inMemoryScaffolder';
import { smallScaffolder } from '../scaffolder/scaffolderConfig';
import type { Deliveries, Delivery } from './notificationAction';
import { createWorld, template } from './world';

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  ...smallScaffolder,
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
];

const name = (userRef: string) => (userRef === VIEWER ? 'you' : userRef.split('/')[1]);

/** Who got a notification, in the words of the panel. */
function describe({ call, sent }: Delivery): string {
  if (call.recipients.type === 'broadcast') {
    return 'A broadcast, for everyone. It is on your page.';
  }
  const refs = [call.recipients.entityRef].flat().join(', ');
  const users = sent.users.map(name).join(', ') || 'nobody';
  return `For ${refs}: ${users}. ${sent.forViewer ? 'It is on your page.' : 'You are not one of them, your page has nothing new.'}`;
}

/** The notifications that the template of the app has sent, above the app. */
function DeliveriesList({ deliveries }: { deliveries: Deliveries }) {
  const all = useSyncExternalStore(deliveries.subscribe, deliveries.getAll);

  return (
    <>
      <p id="deliveries" className="mt-3 font-medium">
        Notifications that the template has sent: {all.length}
      </p>
      {all.length === 0 ? (
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          None yet. Run the template, and its notifications are here.
        </p>
      ) : (
        <ol aria-labelledby="deliveries" className="mt-2 list-decimal space-y-1 pl-5">
          {all.map((delivery, index) => (
            <li key={index}>
              <span className="font-medium">{delivery.call.payload.title}</span>{' '}
              <span className="text-slate-600 dark:text-slate-300">{describe(delivery)}</span>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}

/**
 * The scaffolder with a template that sends notifications, and the notifications page of the
 * same app. The panel above the app has what a user does not see: the notifications for
 * other people, and a switch that takes the notifications backend down.
 */
export default function TemplateNotificationsApp() {
  const { features, deliveries, state } = useMemo(() => {
    const world = createWorld();
    return {
      deliveries: world.deliveries,
      state: world.state,
      features: [
        ...catalogWith(world.catalog.api),
        ...scaffolderWith([template], world.actions),
        notificationsPlugin,
        signalsPlugin,
        createFrontendModule({
          pluginId: 'notifications',
          extensions: [
            ApiBlueprint.make({
              params: (defineParams) =>
                defineParams({
                  api: notificationsApiRef,
                  deps: {},
                  factory: () => world.backend.api,
                }),
            }),
          ],
        }),
        createFrontendModule({
          pluginId: 'signals',
          extensions: [
            ApiBlueprint.make({
              params: (defineParams) =>
                defineParams({ api: signalApiRef, deps: {}, factory: () => world.signals }),
            }),
          ],
        }),
      ],
    };
  }, []);
  const [up, setUp] = useState(true);

  return (
    <div>
      <div className="border-b border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={up}
            onChange={(event) => {
              state.up = event.target.checked;
              setUp(event.target.checked);
            }}
          />
          The notifications backend is up
        </label>
        <DeliveriesList deliveries={deliveries} />
      </div>
      <EmbeddedBackstageApp
        title="Template notifications app"
        features={features}
        extensions={extensions}
        initialPath="/create"
      />
    </div>
  );
}
