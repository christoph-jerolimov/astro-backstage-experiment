import {
  ApiBlueprint,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import { notificationsApiRef } from '@backstage/plugin-notifications';
import notificationsPlugin from '@backstage/plugin-notifications/alpha';
import { signalApiRef } from '@backstage/plugin-signals-react';
import signalsPlugin from '@backstage/plugin-signals/alpha';
import type { JsonValue } from '@backstage/types';
import { useMemo, useState } from 'react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import type { Sent } from './NotificationsBackend';
import { createBackend, entities, VIEWER } from './notificationsWorld';
import { callSource, senders, type Sender } from './senders';

/** In an `app-config.yaml` this is the list under `app.extensions`. */
const extensions: JsonValue[] = [
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
];

const name = (userRef: string) => (userRef === VIEWER ? 'you' : userRef.split('/')[1]);

/** What happened to a notification, in the words of the panel. */
function describe({ call }: Sender, sent: Sent, withSignals: boolean): string {
  const who =
    call.recipients.type === 'broadcast'
      ? 'A broadcast has no list of users, it is for everyone.'
      : `The catalog has ${sent.users.length} ${sent.users.length === 1 ? 'user' : 'users'} for it: ${sent.users.map(name).join(', ')}.`;
  if (!sent.forViewer) {
    return `${who} You are not one of them, so your page has nothing new.`;
  }
  const stored = sent.replaced
    ? 'It has the scope of an earlier notification, and took its place.'
    : 'The backend stored it.';
  const told = withSignals
    ? 'A signal told the app, and an open page shows it within two seconds.'
    : 'No signal: the page shows it when you open it again.';
  return `${who} ${stored} ${told}`;
}

const button =
  'rounded-full bg-slate-100 px-3 py-1 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';

/**
 * The notifications page, and above it the backend plugins that send notifications. The
 * signals plugin of the app can be taken out, to see what it is for.
 */
export default function NotificationsIntroApp() {
  const { backend, signals } = useMemo(createBackend, []);
  const [withSignals, setWithSignals] = useState(true);
  const [last, setLast] = useState<{ sender: Sender; sent: Sent }>();

  const features = useMemo<FrontendFeature[]>(
    () => [
      ...catalogWith(new BrowserCatalogClient({ entities })),
      notificationsPlugin,
      createFrontendModule({
        pluginId: 'notifications',
        extensions: [
          ApiBlueprint.make({
            params: (defineParams) =>
              defineParams({ api: notificationsApiRef, deps: {}, factory: () => backend.api }),
          }),
        ],
      }),
      ...(withSignals
        ? [
            signalsPlugin,
            createFrontendModule({
              pluginId: 'signals',
              extensions: [
                ApiBlueprint.make({
                  params: (defineParams) =>
                    defineParams({ api: signalApiRef, deps: {}, factory: () => signals }),
                }),
              ],
            }),
          ]
        : []),
    ],
    [backend, signals, withSignals],
  );

  return (
    <div>
      <div className="border-b border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <p id="senders" className="font-medium">
          Backend plugins send a notification
        </p>
        <div role="group" aria-labelledby="senders" className="mt-3 flex flex-wrap gap-2">
          {senders.map((sender) => (
            <button
              key={sender.label}
              type="button"
              className={button}
              onClick={() => setLast({ sender, sent: backend.send(sender.call, sender.origin) })}
            >
              {sender.label}
            </button>
          ))}
        </div>
        <label className="mt-3 flex items-center gap-2">
          <input
            type="checkbox"
            checked={withSignals}
            onChange={(event) => setWithSignals(event.target.checked)}
          />
          The app has the signals plugin
        </label>
        <p id="notification-sent" role="status" className="mt-3">
          {last
            ? describe(last.sender, last.sent, withSignals)
            : 'Nothing sent yet. The two notifications of the page are from before.'}
        </p>
        {last && (
          <details className="mt-3">
            <summary className="cursor-pointer">The call of {last.sender.origin}</summary>
            <pre className="mt-2 overflow-x-auto rounded-md bg-slate-100 p-3 font-mono text-xs text-slate-800 dark:bg-slate-900 dark:text-slate-200">
              {callSource(last.sender)}
            </pre>
          </details>
        )}
      </div>
      <EmbeddedBackstageApp
        key={String(withSignals)}
        title="Notifications app"
        features={features}
        extensions={extensions}
        initialPath="/notifications"
      />
    </div>
  );
}
