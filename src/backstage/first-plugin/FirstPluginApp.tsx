import type { FrontendFeature } from '@backstage/frontend-plugin-api';
import catalogPlugin from '@backstage/plugin-catalog/alpha';
import { useMemo, useState } from 'react';
import { catalogPaths, smallCatalog } from '../catalog/catalogConfig';
import { inMemoryCatalogModule } from '../catalog/inMemoryCatalogModule';
import ConfigChoices from '../embedded/ConfigChoices';
import EmbeddedBackstageApp from '../embedded/EmbeddedBackstageApp';
import { backendFetchModule } from '../identity/backendFetchModule';
import { createOnCallBackend, type SeenRequest } from './onCallBackend';
import { onCallPlugin as step1 } from './step1';
import { onCallPlugin as step2 } from './step2';
import { onCallPlugin as step3 } from './step3';

const steps = [
  {
    label: '1. A page',
    description: 'The plugin has a page. Its data is a constant in the plugin.',
    plugin: step1,
    initialPath: '/on-call',
  },
  {
    label: '2. An API',
    description: 'The page asks an API of the plugin, and the API asks the backend.',
    plugin: step2,
    initialPath: '/on-call',
  },
  {
    label: '3. A card',
    description: 'The plugin adds a card to the pages of components in the catalog.',
    plugin: step3,
    initialPath: catalogPaths.shopApi,
  },
];

/**
 * An app with the catalog and the "On call" plugin, as it is after each step of the post.
 * The panel below the app shows the requests that arrived at the backend of the plugin.
 */
export default function FirstPluginApp() {
  const [step, setStep] = useState(0);
  const [down, setDown] = useState(false);
  const [requests, setRequests] = useState<SeenRequest[]>([]);

  const features = useMemo<FrontendFeature[]>(
    () => [
      catalogPlugin,
      inMemoryCatalogModule,
      steps[step].plugin,
      backendFetchModule({
        backend: createOnCallBackend({
          down,
          onRequest: (request) => setRequests((earlier) => [...earlier, request]),
        }),
        withToken: true,
      }),
    ],
    [step, down],
  );

  return (
    <div>
      <ConfigChoices
        label="The step of the plugin"
        choices={steps}
        selected={step}
        onSelect={(index) => {
          setStep(index);
          setRequests([]);
        }}
      />
      <EmbeddedBackstageApp
        key={`${step}-${down}`}
        title="App with the first plugin"
        features={features}
        extensions={smallCatalog}
        initialPath={steps[step].initialPath}
      />
      <div
        id="on-call-backend"
        className="border-t border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
      >
        <p className="font-medium">What arrived at the backend of the plugin</p>
        {requests.length === 0 ? (
          <p role="status" className="mt-3 text-slate-600 dark:text-slate-300">
            No request arrived.
          </p>
        ) : (
          <ol aria-label="Requests at the backend" className="mt-3 space-y-1">
            {requests.map((request, index) => (
              <li key={index}>
                <code>
                  {request.method} {request.path}
                </code>{' '}
                got the status {request.status}
              </li>
            ))}
          </ol>
        )}
        <label className="mt-4 flex items-center gap-2">
          <input
            type="checkbox"
            checked={down}
            onChange={(event) => {
              setDown(event.target.checked);
              setRequests([]);
            }}
          />
          The backend of the plugin is down
        </label>
      </div>
    </div>
  );
}
