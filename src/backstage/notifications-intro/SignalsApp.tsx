import {
  ApiBlueprint,
  createFrontendModule,
  type FrontendFeature,
} from '@backstage/frontend-plugin-api';
import { signalApiRef } from '@backstage/plugin-signals-react';
import signalsPlugin from '@backstage/plugin-signals/alpha';
import type { JsonValue } from '@backstage/types';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BrowserCatalogClient } from '../catalog/BrowserCatalogClient';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { catalogWith } from '../scaffolder/inMemoryScaffolder';
import { BrowserSignals } from './BrowserSignals';
import buildsPlugin, { type BuildSignal } from './buildsPlugin';
import { entities } from './notificationsWorld';

/** How long a build takes. Long enough to see it run. */
const BUILD_TIME = 1500;

/** The components that the backend builds, and how their builds end. */
const components: { name: string; ends: BuildSignal['status'] }[] = [
  { name: 'shop-api', ends: 'passed' },
  { name: 'invoice-worker', ends: 'failed' },
];

const extensions: JsonValue[] = [
  { 'catalog-filter:catalog/list': { config: { initialFilter: 'all' } } },
  { 'catalog-filter:catalog/mode': false },
  { 'catalog-filter:catalog/namespace': false },
  { 'catalog-filter:catalog/processing-status': false },
  { 'entity-card:catalog/has-subcomponents': false },
];

const button =
  'rounded-full bg-slate-100 px-3 py-1 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';

/**
 * A page of an own plugin that listens to signals, and above it the backend of the plugin
 * that publishes them.
 */
export default function SignalsApp() {
  const signals = useMemo(() => new BrowserSignals(), []);
  const [last, setLast] = useState<{ message: BuildSignal; heard: number }>();
  const numbers = useRef<Record<string, number>>({});
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const publish = (message: BuildSignal) =>
    setLast({ message, heard: signals.publish('builds', message) });

  const build = ({ name, ends }: (typeof components)[number]) => {
    const number = (numbers.current[name] ?? 0) + 1;
    numbers.current[name] = number;
    publish({ component: name, build: number, status: 'running' });
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      publish({ component: name, build: number, status: ends });
    }, BUILD_TIME);
    timers.current.add(timer);
  };

  const features = useMemo<FrontendFeature[]>(
    () => [
      buildsPlugin,
      ...catalogWith(new BrowserCatalogClient({ entities })),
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
    ],
    [signals],
  );

  return (
    <div>
      <div className="border-b border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <p id="builds-backend" className="font-medium">
          The backend of the builds plugin
        </p>
        <div role="group" aria-labelledby="builds-backend" className="mt-3 flex flex-wrap gap-2">
          {components.map((component) => (
            <button
              key={component.name}
              type="button"
              className={button}
              onClick={() => build(component)}
            >
              Build {component.name}
            </button>
          ))}
        </div>
        <p id="signal-published" role="status" className="mt-3">
          {last ? (
            <>
              Published on the channel <code>builds</code>:{' '}
              <code>{JSON.stringify(last.message)}</code>.{' '}
              {last.heard === 0
                ? 'No page listens on the channel. Nobody will ever see this signal.'
                : 'The page of the plugin listens on the channel.'}
            </>
          ) : (
            'Nothing published yet.'
          )}
        </p>
      </div>
      <EmbeddedBackstageApp
        title="Signals app"
        features={features}
        extensions={extensions}
        initialPath="/builds"
      />
    </div>
  );
}
